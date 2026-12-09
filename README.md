# 🎁 연말 랜덤 선물 뽑기

React + TypeScript + Tailwind CSS(v4) + socket.io로 만든 실시간 선물 뽑기예요. PC와 모바일 모두 쓸 수 있어요.

## 규칙
1. 방장이 방을 만들고 초대 링크(또는 5자리 코드)를 공유해요
2. 모두 들어오면 방장이 시작 → 각자 **내 선물 번호**를 받아요 (다른 사람에게는 안 보여요)
3. 선물에 번호를 붙여서 가운데 모으고, 무작위로 정해진 순서대로 한 명씩 뽑아요
4. **아무도 자기가 가져온 선물은 뽑지 않아요.** 시작할 때 서버가 완전순열(derangement)로 배정을 미리 정해 두고, 뽑을 때 공개만 해요
5. 다 뽑고 나면 방장이 "누가 준비했는지 공개"를 누를 수 있어요

- 새로고침하거나 폰 화면이 꺼져도 같은 방으로 자동으로 돌아와요
- 차례인 사람의 연결이 끊기면 방장이 대신 뽑을 수 있어요

## 로컬 실행
```bash
npm install
npm run dev
```
- 웹: http://localhost:5173 (서버는 3001번 포트, vite가 프록시해 줘요)
- 같은 와이파이의 폰으로 테스트할 땐 터미널에 뜨는 `Network: http://192.168.x.x:5173` 주소로 접속하세요

## 배포 (UGREEN NAS Docker, 빌드 없이)
```bash
npm run release   # release/ 에 화면(dist) + 서버(server.mjs, 의존성 포함 한 파일) 생성
```
1. NAS `docker/gift-draw` 폴더에 `docker-compose.yml`과 `release` 폴더를 올려요
2. Docker → 프로젝트 → 생성 (저장 경로: `docker/gift-draw`) → 즉시 배포
3. Cloudflare 터널: `gift.yyyerin.co.kr` → `http://192.168.0.18:3008`

수정 후 다시 올릴 땐 `npm run release` → NAS의 `release` 폴더를 교체 → 프로젝트 재시작.

## 구조
```
server/index.ts      방·차례 관리 (socket.io)
server/random.ts     셔플 / 자기 선물 안 걸리는 배정
src/shared/types.ts  서버·클라이언트 공용 타입
src/useRoom.ts       소켓 연결, 재접속, 액션
src/components/      Home → Lobby → Labeling → Drawing → Done, 뽑기 연출(DrawOverlay)
```
