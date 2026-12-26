#include "poudre_trail_engine.hpp"
#include "web_chapters.hpp"
#include <string>
#include <sstream>
#include <emscripten/emscripten.h>
static GameEngine game;
static std::string output;
static std::string q(const std::string &s) { std::string o="\""; for(unsigned char c:s) { if(c=='"'||c=='\\'){o+='\\';o+=c;} else if(c=='\n')o+="\\n"; else if(c=='\r')o+="\\r"; else if(c=='\t')o+="\\t"; else if(c>=32)o+=c; } return o+'"'; }
static int chapter_index(const std::string& id){for(size_t i=0;i<WEB_CHAPTER_COUNT;i++)if(id==WEB_CHAPTERS[i].id)return (int)i;return -1;}
static bool load_chapter(int index, GameEngine& next){
 if(index<0 || (size_t)index>=WEB_CHAPTER_COUNT)return false;
 const auto &c=WEB_CHAPTERS[index];
 auto reader=[&c](const std::string& path){for(size_t i=0;i<c.bodyCount;i++)if(path==c.bodies[i].path)return std::string(c.bodies[i].text);return std::string();};
 if(!next.loadFromText(c.locations,c.events,c.trades,reader)||!next.loadChapter(c.config))return false;
 return true;
}
extern "C" {
EMSCRIPTEN_KEEPALIVE void init_game(){ game.loadEmbeddedWorld(); }
EMSCRIPTEN_KEEPALIVE int begin_chapter(int index,int carry,unsigned seed){auto flags=carry?game.flags():std::set<std::string>{};
 GameEngine next;
 if(!load_chapter(index, next)) return 0;
 game=std::move(next);
 game.setCarriedFlags(flags);
 game.seed(seed);
 game.startGame();
 return 1;
}
EMSCRIPTEN_KEEPALIVE const char* snapshot(){ auto s=game.snapshot(); auto c=game.chapter(); std::ostringstream o; o<<"{\"mode\":"<<(int)s.mode<<",\"huntAmmo\":"<<c.huntAmmo<<",\"ammoName\":"<<q(c.nameAmmo)<<",\"outcomeSupplies\":"<<q(s.outcomeSupplies)<<",\"outcomeStanding\":"<<q(s.outcomeStanding)<<",\"outcomeTime\":"<<q(s.outcomeTime)<<",\"outcomeRemembered\":"<<(s.outcomeRemembered?"true":"false")<<",\"travelNote\":"<<q(s.travelNote)<<",\"chapterId\":"<<q(c.id)<<",\"chapterIndex\":"<<chapter_index(c.id)<<",\"headline\":"<<q(s.headline)<<",\"body\":"<<q(s.body)<<",\"footer\":"<<q(s.footer)<<",\"image\":"<<q(s.imagePath)<<",\"location\":"<<q(s.locationName)<<",\"locationId\":"<<q(s.locationId)<<",\"date\":"<<q(s.dateLabel)<<",\"options\":["; for(size_t i=0;i<s.optionLabels.size();i++){if(i)o<<',';o<<q(s.optionLabels[i]);} o<<"],\"day\":"<<s.day
 <<",\"stock\":["<<c.start.food<<','<<c.start.ammunition<<','<<c.start.medicine<<','<<c.start.tradeGoods
 <<"],\"standing\":[["<<q(c.repA)<<','<<q(s.reputationSummaryJanis)
 <<"],["<<q(c.repB)<<','<<q(s.reputationSummaryFriday)
 <<"],["<<q(c.repC)<<','<<q(s.reputationSummaryMason)<<"]],\"stats\":["; int v[]={s.resources.food,s.resources.ammunition,s.resources.medicine,s.resources.tradeGoods,s.resources.horseCondition,s.resources.morale,s.resources.health}; std::string n[]={c.nameFood,c.nameAmmo,c.nameMedicine,c.nameTrade,c.nameHorses,c.nameMorale,c.nameHealth}; for(int i=0;i<7;i++){if(i)o<<',';o<<"{\"name\":"<<q(n[i])<<",\"value\":"<<v[i]<<'}';} o<<"],\"route\":["; auto route=game.route(); for(size_t i=0;i<route.size();i++){if(i)o<<',';o<<"{\"name\":"<<q(route[i].name)<<",\"x\":"<<route[i].mapX<<",\"y\":"<<route[i].mapY<<",\"miles\":"<<route[i].milesFromStart<<'}';} o<<"],\"chapters\":["; for(size_t i=0;i<WEB_CHAPTER_COUNT;i++){if(i)o<<',';o<<"{\"id\":"<<q(WEB_CHAPTERS[i].id)<<",\"label\":"<<q(WEB_CHAPTERS[i].label)<<'}';} o<<"],\"routeIndex\":"<<game.routeIndex()<<'}';output=o.str();return output.c_str(); }
EMSCRIPTEN_KEEPALIVE void select_option(int i,unsigned seed){ auto s=game.snapshot(); switch(s.mode){case GameMode::TITLE: case GameMode::VICTORY: case GameMode::GAME_OVER: if(i==0){game.seed(seed);game.startGame();} break; case GameMode::TRAVEL: if(i==0)game.travel(); else if(i==1)game.openTrade(); else if(i==2)game.openCamp(); break; default: game.chooseOption(i); } }
EMSCRIPTEN_KEEPALIVE const char* save_game(){output=game.serializeSave();return output.c_str();}
EMSCRIPTEN_KEEPALIVE int load_game(const char *s) {
 if (!s || !*s) return 0;
 const std::string save(s);
 const auto id = GameEngine::chapterOfSave(save);
 // Parse into a candidate so failed loads preserve the active chapter and RNG.
 GameEngine next;
 if (id == "1864") {
  if (!next.loadEmbeddedWorld()) return 0;
 } else if (!load_chapter(chapter_index(id), next)) {
  return 0;
 }
 if (!next.loadSaveText(save)) return 0;
 game = std::move(next);
 return 1;
}
}
