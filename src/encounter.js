export function availableOptions(beats, history, index = history.length) {
  return (beats[index]?.options || []).flatMap((o, i) =>
    (o.requires ?? []).every((g) => g.choices.includes(history[g.beat]))
      ? [i]
      : [],
  );
}
// Domain-neutral mapped choice / consequence pair. The caller supplies location and permission.
export function encounterSupplies(data) {
  if (
    !Array.isArray(data?.beats) ||
    data.beats.length < 1 ||
    data.beats.length > 1024
  )
    throw Error("Missing beats");
  const beats = structuredClone(data.beats);
  for (const beat of beats) {
    if (
      ![beat.title, beat.actor, beat.line, beat.site, beat.zone].every(
        (x) => typeof x === "string" && x.trim(),
      ) ||
      !Array.isArray(beat.options) ||
      !beat.options.length ||
      !beat.options.every(
        (o) =>
          typeof o.label === "string" &&
          o.label &&
          typeof o.result === "string" &&
          o.result,
      )
    )
      throw Error("Incomplete scene");
  }
  for (const [index, b] of beats.entries()) {
    if (
      b.point !== undefined &&
      (!Array.isArray(b.point) ||
        b.point.length !== 2 ||
        !b.point.every((v) => Number.isFinite(v) && Math.abs(v) < 1e6))
    )
      throw Error("Invalid surface binding");
    if (!b.options.some((o) => o.requires === undefined))
      throw Error("Missing open route");
    for (const o of b.options)
      if (
        o.requires !== undefined &&
        (!Array.isArray(o.requires) ||
          !o.requires.every(
            (g) =>
              Number.isInteger(g.beat) &&
              g.beat >= 0 &&
              g.beat < index &&
              Array.isArray(g.choices) &&
              g.choices.length &&
              g.choices.every(
                (v) =>
                  Number.isInteger(v) &&
                  v >= 0 &&
                  v < beats[g.beat].options.length,
              ),
          ))
      )
        throw Error("Invalid prior choice");
  }
  return {
    resolveChoice: {
      id: "resolveChoice",
      version: "1",
      inputs: { state: "object", choice: "integer", context: "object" },
      outputs: { event: "object" },
      execute({ state, choice, context }) {
        const index = state.choices.length,
          beat = beats[index];
        if (
          !beat ||
          context.index !== index ||
          beat.zone !== context.zone ||
          !context.allowed.includes(choice) ||
          !availableOptions(beats, state.choices).includes(choice) ||
          !beat.options[choice]
        )
          throw Error("Action no longer available");
        return {
          event: {
            index,
            choice,
            site: beat.site,
            result: beat.options[choice].result,
          },
        };
      },
    },
    rememberChoice: {
      id: "rememberChoice",
      version: "1",
      inputs: { state: "object", event: "object" },
      outputs: { state: "object" },
      execute({ state, event }) {
        if (event.index !== state.choices.length) throw Error("Stale choice");
        state.choices.push(event.choice);
        state.memory[event.site] = event.result;
        return { state };
      },
    },
  };
}
