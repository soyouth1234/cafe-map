/*
  카페 기록 파일
  ─────────────
  카페 하나가 { ... } 한 덩어리예요. 새 카페는 맨 위에 추가하면 돼요.

  id       : 영어 소문자와 하이픈으로 된 고유 이름 (주소창 #뒤에 쓰여요)
  name     : 카페 이름
  area     : 동네
  address  : 주소 (카카오맵 링크에 쓰여요)
  lat, lng : 위도, 경도 (지도에 스티커가 붙는 위치)
  visited  : 방문한 날 "YYYY-MM-DD"
  rating   : 원두 점수 1~5
  color    : 스티커 색 "pink" | "yellow" | "blue" | "green" | "plum"
  photos   : photos 폴더 안 사진 경로 목록
  menus    : 마신 것, 먹은 것 { name, price, note }
  review   : 후기 (줄바꿈은 \n)
  example  : true 이면 "예시" 표시. 진짜 기록을 넣으면 예시는 지워 주세요.
*/
window.CAFES = [
  {
    id: "example-moraeal",
    name: "모래알 커피",
    area: "연남",
    address: "서울 마포구 연남동",
    lat: 37.5622, lng: 126.9245,
    visited: "2026-11-15",
    rating: 5,
    color: "pink",
    photos: [],
    menus: [
      { name: "흑임자 라떼", price: 6500, note: "달지 않고 고소함. 시그니처라 할 만해" },
      { name: "버터 스콘", price: 4000, note: "겉바속촉, 클로티드 크림 같이 줌" }
    ],
    review: "골목 안쪽이라 찾기 어려웠는데 들어가자마자 고소한 냄새.\n창가 바 자리에 앉아서 책 반 권 읽고 나왔다. 또 갈 곳!",
    example: true
  },
  {
    id: "example-latenoon",
    name: "늦은오후 로스터스",
    area: "성수",
    address: "서울 성동구 성수동2가",
    lat: 37.5446, lng: 127.0557,
    visited: "2026-11-02",
    rating: 4,
    color: "blue",
    photos: [],
    menus: [
      { name: "에티오피아 핸드드립", price: 7000, note: "꽃향, 산미 있음" },
      { name: "바스크 치즈케이크", price: 7500, note: "" }
    ],
    review: "창고를 개조한 큰 공간. 주말엔 사람이 많아서 평일 오후 추천.\n직접 볶은 원두를 고를 수 있는 게 좋았다.",
    example: true
  },
  {
    id: "example-changga",
    name: "창가자리",
    area: "서촌",
    address: "서울 종로구 누하동",
    lat: 37.5797, lng: 126.9681,
    visited: "2026-10-19",
    rating: 4,
    color: "yellow",
    photos: [],
    menus: [
      { name: "유자 에이드", price: 6000, note: "새콤, 얼음 많음" }
    ],
    review: "한옥 2층에서 인왕산이 보인다. 단풍 시즌에 꼭 다시 오기.",
    example: true
  }
];
