# 내 땅 키우기 · 도청신도시 꾸미기

건물을 지운 맨땅(실제 도청 신도시 지형) 위에 길·집·시설을 짓는 놀이용 3D 화면입니다.

- 주소 : https://ssemtke25-png.github.io/grow/
- 공공 놀이 코너용 (판매하지 않음)
- 지형 : Mapzen Terrain Tiles (SRTM 등 공개 자료) · 하천 : © OpenStreetMap 기여자
- 지형 다시 받기 : Actions → 「내 땅 키우기 지형 받기」 → Run workflow

## 파일 (0.3.1 판부터 기능별로 나눔)

- index.html : 화면 틀 + 시작 단계 (지형 자료 받고 아래 파일을 순서대로 불러옴)
- data/game/js/00_data.js : 판 번호(GAME_V) · 시설 목록 · 일터별 하는 일
- 10_world.js 땅·물·장면·빛 / 20_models.js 모양·캐릭터·도청 / 30_roads.js 길·다리·터널·가로등·도로명판
- 40_buildings.js 건물·주소·번호판·만족도·구역 합쳐 그리기 / 50_people.js 주민·자동차·버스 / 55_life.js 소식지·불·계절·축제 / 60_tools.js 놓기·허물기 / 70_ui.js 정보창·메뉴·카메라 / 75_save.js 저장 칸·파일·앱 설치 / 80_main.js 시간·저장·시작
- 본보기 마을 : 주소 끝에 ?demo (data/game/sample_docheong.json)
- 앱 설치 : manifest.webmanifest · sw.js · data/game/icon-192/512.png
- 판을 올릴 때 : 00_data.js 의 GAME_V 와 index.html 의 `00_data.js?v=` 를 같이 바꾸기 (브라우저가 옛 파일을 안 쓰게)

## 출처
- 지형 : Mapzen Terrain Tiles (SRTM 등 공개 자료) · 하천 : © OpenStreetMap 기여자 (ODbL)
- 모형 일부 : Kenney (MIT) — data/game/models/출처.txt, 각 폴더 LICENSE.md
- three.js (MIT)
