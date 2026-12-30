// The game's own MP3 decoder (src/mp3.js): minimp3 (CC0, github.com/lieff/minimp3) as a small WebAssembly file. Build: tools/mp3/build.sh
#define MINIMP3_ONLY_MP3
#define MINIMP3_NO_SIMD
#define MINIMP3_FLOAT_OUTPUT
#define MINIMP3_IMPLEMENTATION
#include "minimp3.h"
void *memset(void *d,int c,size_t n){unsigned char *p=d;while(n--)*p++=(unsigned char)c;return d;}
void *memcpy(void *d,const void *s,size_t n){unsigned char *p=d;const unsigned char *q=s;while(n--)*p++=*q++;return d;}
void *memmove(void *d,const void *s,size_t n){unsigned char *p=d;const unsigned char *q=s;if(p<q)while(n--)*p++=*q++;else{p+=n;q+=n;while(n--)*--p=*--q;}return d;}
#define IN 65536
static mp3dec_t dec;static mp3dec_frame_info_t info;static unsigned char in[IN];static float pcm[MINIMP3_MAX_SAMPLES_PER_FRAME];
#define API(n) __attribute__((export_name(#n))) 
API(input) unsigned char *input(void){return in;}
API(output) float *output(void){return pcm;}
API(reset) void reset(void){mp3dec_init(&dec);}
// one frame out of the first n bytes of input(): samples per channel; then used() bytes are done with
API(frame) int frame(int n){return mp3dec_decode_frame(&dec,in,n,pcm,&info);}
API(used) int used(void){return info.frame_bytes;}
API(rate) int rate(void){return info.hz;}
API(channels) int channels(void){return info.channels;}
