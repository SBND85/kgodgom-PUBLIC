/* ============================================================
   K-GodGom YouTube 안내 섹션 설정
   ------------------------------------------------------------
   홈페이지는 /api/youtube 로 채널의 최신 영상을 "자동"으로 불러옵니다.
   새 숏폼을 올리면 15분 안에 홈페이지에 저절로 나타나요. 이 파일을 고칠 필요 없음.
   아래 videos 목록은 자동 불러오기가 실패할 때만 쓰는 예비 목록입니다(최신순, 숏폼만).
   - ep: 오래된 순으로 매긴 회차 번호(첫 숏폼 = 1). 모르면 null (EP 배지가 안 나옴).
   - 페이지에는 개수 카운터가 없습니다. 채널 전체 영상 수는 index.html에 날짜와 함께 직접 적습니다.
   ============================================================ */
window.KG_SHORTS = {
  channelUrl: "https://www.youtube.com/@kgodgom",
  subscribeUrl: "https://www.youtube.com/channel/UC9X6EcLGQ9bB5MnH3yLayxQ?sub_confirmation=1",
  videos: [
    { id: "QNIwNlKAjH0", ep: null, title: "Koreans Say 'Have You Eaten?' Instead of Hi. Why?", published: "" },
    { id: "Sn2PdDbqpVU", ep: null, title: "QUIZ: Koreans Eat Rice With... What?", published: "" },
    { id: "1uWtYyMb3b8", ep: null, title: "Birthday in Korea? Breakfast Is Seaweed Soup", published: "" },
    { id: "30k6TIMOfIs", ep: null, title: "QUIZ: Which Floor Do Some Korean Elevators Skip?", published: "" },
    { id: "vC9gXblGmbs", ep: null, title: "Lost in Korea? This 4-Digit Number Speaks English", published: "" },
    { id: "JzzvwpraZCs", ep: null, title: "Wait, Korean Side Dishes Are Free? Banchan Explained", published: "" },
    { id: "zQ7auX1uSZ8", ep: null, title: "QUIZ: A Korean Baby Grabs Thread. What Does It Mean?", published: "" },
    { id: "DuMQ6hdt2Jg", ep: null, title: "2 in 3 Korean Homes Are Apartments. Really.", published: "" },
    { id: "9mKkD085v50", ep: null, title: "This Seoul Hanok Village Closes to Tourists at 5 PM", published: "" },
    { id: "IIEGOcnPRKA", ep: null, title: "Han River Picnic: How Delivery Finds You", published: "" },
    { id: "i10FtN9yw-M", ep: null, title: "Kimjang: Korea's Kimchi Season Is UNESCO Heritage", published: "" },
    { id: "Mpj6I3Jlba8", ep: null, title: "Seoul Tore Down a Highway to Get a Stream Back", published: "" },
    { id: "uPh4W4tj5gY", ep: null, title: "Seoul's Bridge Fountain Holds a World Record", published: "" },
    { id: "E3G-z_YnyP8", ep: null, title: "Kim, Lee or Park: How Many Koreans? Quiz", published: "" },
    { id: "9Lwo_U88g8o", ep: null, title: "Why Koreans Swap Chocolate Sticks on Nov 11", published: "" }
  ]
};
