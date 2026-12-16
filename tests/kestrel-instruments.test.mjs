import test from "node:test";
import assert from "node:assert/strict";
import {generateKestrel, walkParts} from "../src/kestrel/index.js";
import {staticMeshes} from "../src/kestrel/geometry.js";

const ids = ["gauge","display","panel","dashboard","cosmoscope"];
const all = model => [...walkParts(model.parts)];
const role = (model, key) => all(model).find(p => p.role === key);
const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, a+" != "+b);
const seeds = [...Array.from({length:100}, (_,i)=>i+1), 0, 0xffffffff, 3082551];

test("instrument families replay and preserve mounts, actions and limits across LOD", () => {
  for (const id of ids) {
    const variants = new Set();
    for (const seed of seeds) {
      const high = generateKestrel(id,{seed});
      const low = generateKestrel(id,{seed,lod:1});
      const serialized = JSON.stringify(high);
      variants.add(JSON.stringify(high.parts));
      assert.equal(serialized, JSON.stringify(generateKestrel(id,{seed,...high.params})));
      assert.ok(low.count < high.count);
      const mounts = model => all(model)
        .filter(p=>p.action || ["energy","speed","scope-eyepiece","gauge-needle"].includes(p.role))
        .map(p=>[p.action,p.role,p.pos,p.size,p.rot]);
      assert.deepEqual(mounts(high), mounts(low));
      if (id === "dashboard") {
        assert.ok(high.count<=450, high.count+" high detail parts");
        assert.ok(low.count<=160, low.count+" reduced detail parts");
      }
    }
    assert.equal(variants.size,seeds.length,id);
  }
});

test("needle tracks the signed 270 degree calibration and readout at both stops", () => {
  for (let family=0; family<4; family++) {
    for (const value of [0,.02,.5,.84,1]) {
      const gauge = generateKestrel("gauge",{family,value});
      const needle = role(gauge,"gauge-needle");
      const ticks = all(gauge).filter(p=>p.role==="scale-tick");
      close(needle.rot[2],(1-2*value)*.75*Math.PI);
      close(ticks[0].rot[2],.75*Math.PI);
      close(ticks.at(-1).rot[2],-.75*Math.PI);
      assert.equal(Number(role(gauge,"gauge-reading").text), Math.round(value*100));
      const hand = needle.children[0];
      assert.ok(hand.pos[1]+hand.size[1]/2 < .37);
    }
  }
});

test("flight display uses its state for radar azimuth or signed pitch and bar", () => {
  for (let family=0; family<4; family++) for (const value of [0,.5,.92,1]) {
    const display = generateKestrel("display",{family,value});
    assert.equal(role(display,"flight-screen").action,"chart");
    const expected = family%2 ? Math.round((value-.5)*90) : Math.round(value*360)%360;
    assert.equal(Number(role(display,"flight-reading").text),expected);
    close(role(display,"flight-bar")?.size[0] ?? 0, .29*value);
    if (!(family%2)) close(role(display,"radar-sweep").rot[2],-2*Math.PI*value);
    else assert.ok(role(display,"attitude"));
  }
});

function assertSeparate(mounts) {
  for (const [i,a] of mounts.entries()) for (const b of mounts.slice(i+1)) {
    assert.ok([0,1].some(axis=>Math.abs(a.pos[axis]-b.pos[axis]) > (a.size[axis]+b.size[axis])/2),
      a.role+" touches "+b.role);
  }
}

test("dashboard nests a central chart, flanking gauges, controls and distinct keys", () => {
  for (const seed of seeds) {
    const dashboard = generateKestrel("dashboard",{seed});
    const slots = dashboard.parts.filter(p=>p.kit);
    assertSeparate(slots);
    close(role(dashboard,"display").pos[0],0);
    assert.ok(role(dashboard,"energy").pos[0]<0 && role(dashboard,"speed").pos[0]>0);
    const keys = all(dashboard).filter(p=>p.kit && p.action).map(p=>p.action).sort();
    assert.deepEqual(keys,["chart","cruise","gear","journal","power","shift","story","survey","view"]);
    const controls = role(dashboard,"panel").children.filter(p=>p.kit);
    assertSeparate(controls);
    for (const p of controls) assert.ok(Math.abs(p.pos[0])+p.size[0]/2 <= .5);
    assert.equal(role(dashboard,"dial-legend").text,"PWR");
    assert.ok(all(dashboard).some(p=>p.role==="button-legend" && p.text==="PING"));
  }
});

test("focus scale turns while lens travels on axis and drawtube stays coupled", () => {
  for (const seed of seeds) for (const value of [0,.25,.5,.75,1]) {
    const scope = generateKestrel("cosmoscope",{seed,value});
    const eye = role(scope,"scope-eyepiece");
    assert.equal(role(scope,"scope-body").action,"scope");
    close(role(scope,"scope-focus").rot[2],-.8*Math.PI*value);
    close(eye.pos[2],.56+.12*value);
    const tube = role(scope,"scope-drawtube");
    close(tube.pos[2]+tube.size[2]/2,eye.pos[2]+.005);
    close(tube.pos[2]-tube.size[2]/2,.405);
    assert.deepEqual(role(scope,"scope-lens").pos.slice(0,2),[0,0]);
  }
});

test("instrument mesh fits mounting envelope in each family at alternating travel stops", () => {
  const heights = {gauge:1,display:.6,panel:.5,dashboard:.24,cosmoscope:1};
  for (const id of ids) for (let family=0; family<4; family++) {
    const model = generateKestrel(id,{family,value:family%2,seed:family+1});
    const {meshes} = staticMeshes(model);
    for (const mesh of meshes) {
      const xyz = mesh.positions;
      for (let i=0; i<xyz.length; i+=3) {
        if (!(Math.abs(xyz[i])<=.50001 && Math.abs(xyz[i+1])<=heights[id]/2+.00001 && xyz[i+2]>=-.00001))
          assert.fail(id+" family "+family+" vertex "+xyz.slice(i,i+3));
      }
    }
  }
});


test("subpixel readings retain their scale without adding a degenerate bar", () => {
  for (const value of [Number.MIN_VALUE,1e-12,.000099,.0001]) {
    const display = generateKestrel("display",{value});
    assert.equal(!!role(display,"flight-bar"),value >= .0001);
    assert.ok(all(display).every(part=>part.size.every(n=>n>0)));
  }
});
