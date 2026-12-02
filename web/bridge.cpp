#include "poudre_trail_engine.hpp"
#include <string>
#include <sstream>
#include <emscripten/emscripten.h>
static GameEngine game;
static std::string output;
static std::string q(const std::string &s) { std::string o="\""; for(unsigned char c:s) { if(c=='"'||c=='\\'){o+='\\';o+=c;} else if(c=='\n')o+="\\n"; else if(c=='\r')o+="\\r"; else if(c=='\t')o+="\\t"; else if(c>=32)o+=c; } return o+'"'; }
extern "C" {
EMSCRIPTEN_KEEPALIVE void init_game(){ game.loadEmbeddedWorld(); }
EMSCRIPTEN_KEEPALIVE const char* snapshot(){ auto s=game.snapshot(); auto c=game.chapter(); std::ostringstream o; o<<"{\"mode\":"<<(int)s.mode<<",\"headline\":"<<q(s.headline)<<",\"body\":"<<q(s.body)<<",\"footer\":"<<q(s.footer)<<",\"image\":"<<q(s.imagePath)<<",\"location\":"<<q(s.locationName)<<",\"locationId\":"<<q(s.locationId)<<",\"date\":"<<q(s.dateLabel)<<",\"options\":["; for(size_t i=0;i<s.optionLabels.size();i++){if(i)o<<',';o<<q(s.optionLabels[i]);} o<<"],\"stats\":["; int v[]={s.resources.food,s.resources.ammunition,s.resources.medicine,s.resources.tradeGoods,s.resources.horseCondition,s.resources.morale,s.resources.health}; std::string n[]={c.nameFood,c.nameAmmo,c.nameMedicine,c.nameTrade,c.nameHorses,c.nameMorale,c.nameHealth}; for(int i=0;i<7;i++){if(i)o<<',';o<<"{\"name\":"<<q(n[i])<<",\"value\":"<<v[i]<<'}';} o<<"],\"route\":["; auto route=game.route(); for(size_t i=0;i<route.size();i++){if(i)o<<',';o<<"{\"name\":"<<q(route[i].name)<<",\"x\":"<<route[i].mapX<<",\"y\":"<<route[i].mapY<<",\"miles\":"<<route[i].milesFromStart<<'}';} o<<"],\"routeIndex\":"<<game.routeIndex()<<'}';output=o.str();return output.c_str(); }
EMSCRIPTEN_KEEPALIVE void select_option(int i,unsigned seed){ auto s=game.snapshot(); switch(s.mode){case GameMode::TITLE: case GameMode::VICTORY: case GameMode::GAME_OVER: if(i==0){game.seed(seed);game.startGame();} break; case GameMode::TRAVEL: if(i==0)game.travel(); else if(i==1)game.openTrade(); else if(i==2)game.openCamp(); break; default: game.chooseOption(i); } }
EMSCRIPTEN_KEEPALIVE const char* save_game(){output=game.serializeSave();return output.c_str();}
EMSCRIPTEN_KEEPALIVE int load_game(const char *s){return game.loadSaveText(s)?1:0;}
}
