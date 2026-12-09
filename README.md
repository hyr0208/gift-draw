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

## 배포 (서버 하나로 프론트까지)
```bash
npm run build   # dist 생성
npm start       # dist + socket 서버를 PORT(기본 3001)에서 같이 서빙
```
Render, Railway, Fly.io 같은 Node 호스팅에 올리면 돼요.
Render 예시: Build Command `npm install --include=dev && npm run build`, Start Command `npm start`

> 방 정보는 서버 메모리에만 있어서, 서버가 재시작되면 방이 사라져요. 하루 쓰기에는 충분해요.

## 구조
```
server/index.ts      방·차례 관리 (socket.io)
server/random.ts     셔플 / 자기 선물 안 걸리는 배정
src/shared/types.ts  서버·클라이언트 공용 타입
src/useRoom.ts       소켓 연결, 재접속, 액션
src/components/      Home → Lobby → Labeling → Drawing → Done, 뽑기 연출(DrawOverlay)
```
