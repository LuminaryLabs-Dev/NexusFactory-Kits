// Cycles LDR sRGB render pass. OIDN 1.4 C ABI. Input and output are RGB8 streams.
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <cmath>
#include <algorithm>
extern "C" {
void* oidnNewDevice(int);
void oidnCommitDevice(void*);
void* oidnNewFilter(void*,const char*);
void oidnSetSharedFilterImage(void*,const char*,void*,int,size_t,size_t,size_t,size_t,size_t);
void oidnSetFilter1i(void*,const char*,int);
void oidnSetFilter1b(void*,const char*,bool);
void oidnCommitFilter(void*);
void oidnExecuteFilter(void*);
int oidnGetDeviceError(void*,const char**);
}
int main(int argc,char**argv){
 if(argc!=3)return 1;
 int w=atoi(argv[1]),h=atoi(argv[2]);
 if(w<=0||h<=0||w>8192||h>8192)return 1;
 std::vector<unsigned char> rgb(w*h*3);
 if(fread(rgb.data(),1,rgb.size(),stdin)!=rgb.size())return 2;
 std::vector<float> a(rgb.size()),b(rgb.size());
 for(size_t i=0;i<a.size();++i)a[i]=rgb[i]/255.f;
 auto d=oidnNewDevice(0);oidnCommitDevice(d);
 auto f=oidnNewFilter(d,"RT");
 oidnSetSharedFilterImage(f,"color",a.data(),3,w,h,0,0,0);
 oidnSetSharedFilterImage(f,"output",b.data(),3,w,h,0,0,0);
 oidnSetFilter1i(f,"maxMemoryMB",196);
 oidnSetFilter1b(f,"srgb",true);
 oidnCommitFilter(f);oidnExecuteFilter(f);
 const char* msg=nullptr;
 if(oidnGetDeviceError(d,&msg)){fprintf(stderr,"%s",msg);return 3;}
 for(size_t i=0;i<a.size();++i)rgb[i]=round(std::clamp(b[i],0.f,1.f)*255);
 return fwrite(rgb.data(),1,rgb.size(),stdout)==rgb.size()?0:4;
}
