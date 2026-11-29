/* =====================================================================
   FCE Graduation – DỮ LIỆU BÀI HỌC (sách FCE Practice Tests – Mark Harrison, Oxford)
   ---------------------------------------------------------------------
   • Mỗi "màn" (stage) = 2 test, mỗi test lấy Paper 1 Reading Part 2 (điền câu A–H) + Paper 3 Use of English Part 1
     (trắc nghiệm A–D). Màn 1 = Test 1 + 2 (?w=1), màn 2 = Test 3 + 4 (?w=2). Mỗi màn nộp 1 lần chung (nộp 2 lần như B2).
   • OPEN_WEEK = số màn đang mở. Cô xem trước màn chưa mở: ?w=3&preview
   • Cú pháp giống trang B2 First:
       ((a/*b/c/d))   chọn 1 – dấu * là đáp án đúng
       [[X]]          chỗ trống điền câu (bài có sents: X = chữ cái A–H của câu đúng)
       {{khoá}} / {{khoá|chữ hiện}}  từ mới tô vàng (chạm xem nghĩa + máy đọc), khoá phải có trong VOCAB
       <span class="exv">…</span>    câu ví dụ (0) đã điền sẵn
   • tip / tipVi: mẹo (câu tiếng Anh + dòng dịch nhỏ). h: gợi ý tiếng Việt, chỉ hiện khi làm lại câu sai, KHÔNG ghi đáp án (mảng = 1 gợi ý / chỗ trống trong đoạn).
   • newWords = ô New words (copy: false = chỉ học, không bắt chép vở).
   ===================================================================== */
// mở cả 2 màn (cô chọn 25/11)
/* ---- MỞ TUẦN ----
   OPEN_WEEK_SET = màn mở tay (như trước đây). OPEN_DATES = ngày TỰ MỞ từng màn (0h giờ Việt Nam), VD { 3: '2026-12-01', 4: '2026-12-08' }:
   đến ngày đó màn tự mở, không cần sửa số. Chỉ tự mở khi màn đó đã có bài. Màn chưa mở vẫn xem trước được bằng ?preview. */
const OPEN_WEEK_SET = 2;
const OPEN_DATES = {};

// Máy chủ nhận bài (Code.gs dùng chung với các trang BTVN khác)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyAom9bBpL0ms0VD7_bz5w691011llkFzttYSjKDyRyMCjLLeUZ4EZGGJLtLMFWuiV4sA/exec';

// TEST 1
const T1_VOCAB = {
  /* Reading Part 2 – Want to join the jet set? */
  'jet off': { w: 'jet off', ipa: '/dʒet ɒf/', vi: 'bay đi (du lịch, công tác)' },
  'cite': { w: 'cite', ipa: '/saɪt/', vi: 'nêu ra, dẫn ra' },
  'keep your feet on the ground': { w: 'keep your feet on the ground', ipa: '/kiːp jɔː fiːt ɒn ðə ɡraʊnd/', vi: 'giữ đầu óc thực tế, tỉnh táo' },
  'illogical': { w: 'illogical', ipa: '/ɪˈlɒdʒɪkl/', vi: 'phi lý, vô lý' },
  'sector': { w: 'sector', ipa: '/ˈsektə(r)/', vi: 'ngành, lĩnh vực' },
  'fresh produce': { w: 'fresh produce', ipa: '/freʃ ˈprɒdjuːs/', vi: 'nông sản tươi (rau, quả…)' },
  'suitability': { w: 'suitability', ipa: '/ˌsuːtəˈbɪləti/', vi: 'sự phù hợp' },
  'secure': { w: 'secure', ipa: '/sɪˈkjʊə(r)/', vi: 'giành được, có được (sau nhiều cố gắng)' },
  'flavour': { w: 'flavour', ipa: '/ˈfleɪvə(r)/', vi: 'nét, màu sắc (đặc trưng)' },
  'indication': { w: 'indication', ipa: '/ˌɪndɪˈkeɪʃn/', vi: 'dấu hiệu cho thấy' },
  'boost': { w: 'boost', ipa: '/buːst/', vi: 'tăng thêm, nâng cao' },
  'burn out': { w: 'burn out', ipa: '/bɜːn aʊt/', vi: 'kiệt sức (vì làm việc quá nhiều)' },
  'appraisal': { w: 'appraisal', ipa: '/əˈpreɪzl/', vi: 'buổi đánh giá (nhân viên)' },
  'likelihood': { w: 'likelihood', ipa: '/ˈlaɪklihʊd/', vi: 'khả năng (xảy ra)' },
  'fondly': { w: 'fondly', ipa: '/ˈfɒndli/', vi: 'một cách trìu mến, vui vẻ' },
  'outlook': { w: 'outlook', ipa: '/ˈaʊtlʊk/', vi: 'cách nhìn, tầm nhìn' },
  'seasoned': { w: 'seasoned', ipa: '/ˈsiːznd/', vi: 'dày dạn kinh nghiệm' },

  /* Use of English Part 1 – Multitasking children */
  'multitask': { w: 'multitask', ipa: '/ˌmʌltiˈtɑːsk/', vi: 'làm nhiều việc cùng lúc' },
  'juggle': { w: 'juggle', ipa: '/ˈdʒʌɡl/', vi: 'xoay xở nhiều thứ cùng lúc' },
  'finding': { w: 'finding', ipa: '/ˈfaɪndɪŋ/', vi: 'kết quả nghiên cứu, phát hiện' },
  'cognitive': { w: 'cognitive', ipa: '/ˈkɒɡnətɪv/', vi: '(thuộc) nhận thức' },
  'exhaustion': { w: 'exhaustion', ipa: '/ɪɡˈzɔːstʃən/', vi: 'sự kiệt sức' },
};

const T1_NEW = ['secure', 'boost', 'likelihood', 'outlook', 'seasoned', 'juggle', 'cognitive', 'exhaustion', 'burn out', 'appraisal', 'indication', 'suitability', 'cite', 'fondly'];

const T1_RP2 = { id: 't1rp2', type: 'text', drag: true, part: 'Test 1',
  title: 'Reading Part 2: Want to join the jet set?',
  how: 'Seven sentences have been removed from the article. Choose from the sentences A–H the one which fits each gap (1–7). There is one extra sentence which you do not need to use.',
  tip: 'The sentence must fit <b>before and after</b> the gap. Watch linking words and pronouns (it, this, they…).', tipVi: 'Đọc cả đoạn, chọn câu khớp với ý cả trước và sau chỗ trống. Chú ý từ nối và đại từ.',
  sents: [
    'On the other hand, it does bring personal benefits, and it also has a dramatic effect on promotion prospects.',
    'Making travel your first requirement is not the way to choose a career.',
    'And realize you might not want to travel for ever.',
    'Employers look for candidates with an international {{outlook}}.',
    'And there are plenty of opportunities.',
    'But not all employers are like this.',
    'Speak to {{seasoned}} international business travellers to get an idea of what you will face.',
    'Employment in communications, banking and finance, and property management is also worth looking at.',
  ],
  paras: [
    { t: '<b class="ph">Want to join the jet set?</b>' },
    { t: 'You could be {{jet off|jetting off}} to exotic locations, staying in five star hotels, eating in top-class restaurants, and it’s all paid for by your employer. Who wouldn’t want a job that involves foreign travel? [[E]] The number of jobs requiring international travel is growing significantly. And {{cite|citing}} business travel experience on your CV can bring enormous professional benefits.',
      h: 'Câu sau nói số lượng việc làm cần đi nước ngoài đang tăng mạnh. Câu trống ngắn, mở đầu bằng từ nối, dẫn sang ý đó.' },
    { t: 'But it’s not always as exciting as it sounds. There is a big difference between travelling to Milan as a tourist and travelling there to spend a day in the type of hotel meeting room that can be found anywhere in Europe. It can be very exciting, but you need to {{keep your feet on the ground|keep your feet firmly on the ground}}. [[G]] Flights can be delayed, things can go wrong and it’s easy to get exhausted. Many jobs mean travelling alone, so you can be lonely.',
      h: 'Câu trước khuyên bạn phải thực tế; câu sau liệt kê những khó khăn sẽ gặp. Câu trống là lời khuyên giúp bạn biết trước những điều đó.' },
    { t: 'Simply targeting any job that involves foreign travel is not the way to start. [[B]] It’s as {{illogical}} as saying you want a job that involves wearing smart clothes. Instead, you should consider all the usual factors, such as qualifications and experience, and only then choose a {{sector}} or company that offers opportunities for international travel.',
      h: 'Câu sau “It’s as illogical as…”: “It” chỉ một cách chọn nghề sai. Câu trống nhắc lại ý của câu trước bằng cách nói khác.' },
    { t: 'The travel and hotel trades are obvious areas, but the commercial sector also offers good prospects for travel. In the retail sector, buyers often travel, especially if they work in {{fresh produce}}, where they have to check the {{suitability}} of crops. [[H]] Jobs in the engineering and environment sector can involve travel, too. Almost any career can mean international travel, if you choose the right company and role. The number of jobs involving travel, especially at middle-management level, is growing.',
      h: 'Đoạn này đang liệt kê các ngành nghề có đi công tác; câu sau có “too”. Câu trống thêm một nhóm ngành nữa vào danh sách.' },
    { t: 'So what will help you {{secure}} a role with an international {{flavour}}? [[D]] A second language is a good {{indication}} of how well someone will adapt. You need to show you are flexible and willing to learn. If your company has a sister company in the Czech Republic, for instance, learning some Czech will {{boost}} your chances.',
      h: 'Câu trước là câu hỏi; câu trống trả lời trực tiếp: các công ty muốn người như thế nào? Câu sau nói về ngoại ngữ và khả năng thích nghi.' },
    { t: 'Find out what the company offers as a support package. Many now guarantee that you can return home at the weekends, or they will limit the amount that people travel each year. [[F]] One company asked graduates fresh out of university to move to another country over a weekend, alone, and to find their own accommodation.',
      h: 'Câu trước kể những công ty hỗ trợ nhân viên tốt; câu sau kể một công ty đối xử rất khắt khe. Câu trống tạo sự đối lập.' },
    { t: 'And it’s as well to remember that international travel can be stressful. People can get {{burn out|burned out}} by international business travel. You need to be in control of your schedule, rather than leaving it to the company. You must ensure you get time to rest and talk to your employer all the time about how you are coping. Don’t wait for formal {{appraisal|appraisals}} or until they ask for your views. [[C]] Most sensible companies ask people to commit to two to three years. This increases the {{likelihood}} of success. And most people who travel on business remember it {{fondly}}.',
      h: 'Câu sau nói công ty chỉ yêu cầu gắn bó 2–3 năm. Câu trống là thêm một lời khuyên (mở đầu bằng “And”) về việc nghĩ đến tương lai lâu dài.' },
  ] };

const T1_UOE1 = { id: 't1uoe1', type: 'text', part: 'Test 1',
  title: 'Use of English Part 1: Multitasking children',
  how: 'Read the text and choose the answer (A, B, C or D) which best fits each gap. There is an example at the beginning (0).',
  tip: 'Read the whole sentence first. Many gaps test collocations and fixed phrases.', tipVi: 'Đọc cả câu (và câu sau) rồi mới chọn. Nhiều câu kiểm tra cụm từ cố định và giới từ đi kèm.',
  paras: [
    { t: '<b class="ph">Multitasking children</b>' },
    { t: 'The trend for children to {{multitask}} by {{juggle|juggling}} all sorts of electronic gadgets at the same time is <span class="exv">seriously</span> damaging their levels of concentration, scientists have warned. ((*Rocketing/Heightening/Ascending/Leaping)) use of the Internet, iPods, mobile phones and DVDs ((stands/rests/*lies/sits)) behind that {{finding}}. Scientists have ((assured/guaranteed/authorized/*confirmed)) the belief of many parents that it is impossible to concentrate on more than one thing at the same time. They found that children ((engaging/*tackling/attending/undergoing)) homework while sending messages via the Internet can ((turn/come/use/*end)) up spending 50% longer than if they had done each task ((*separately/distinctly/apart/aside)).',
      h: ['Cần từ mô tả lượng sử dụng tăng rất nhanh; chọn từ thường dùng cho con số, giá cả, không phải chiều cao hay cú nhảy.',
          'Cụm cố định: something ___ behind a finding = là nguyên nhân thật sự của kết quả đó (chọn động từ hay đi cùng “behind”).',
          'Kết quả nghiên cứu cho thấy phụ huynh đã nghĩ đúng. Động từ nào đi với “the belief” theo nghĩa đó?',
          'Động từ nào đi được với “homework” (bắt tay vào làm một việc khó)? Các từ khác đi với hoạt động, sự kiện hay trải nghiệm.',
          'Chú ý “up spending” phía sau: phrasal verb nào + up + V-ing chỉ kết cục không mong muốn?',
          'Trạng từ cuối câu, đối lập với việc làm nhiều thứ cùng lúc; đứng một mình sau “each task”.'] },
    { t: 'David E Meyer, Professor of {{cognitive|Cognitive}} Psychology at the University of Michigan, said that true multitasking is ((merely/purely/*only/simply)) possible for simple activities such as ironing and listening to the radio. He ((set/put/took/*ran)) experiments demonstrating that young adults who had to ((alter/*switch/interrupt/exchange)) from one maths problem to another wasted significant amounts of time. Meyer said: ‘For situations ((consisting/containing/*involving/meaning)) more complex tasks, especially those requiring language, the total time taken to get all the tasks done will increase ((largely/*greatly/widely/highly)). Over long periods, this kind of multitasking can stress you out and ((result/proceed/*lead/bring)) to mental and physical {{exhaustion}}.’',
      h: ['Ý câu: đa nhiệm thật sự có thể xảy ra nhưng giới hạn ở việc đơn giản. Trạng từ nào đứng tự nhiên trước “possible” với nghĩa giới hạn này?',
          'Collocation với “experiments”: động từ (quá khứ) nào đi với “experiments” nghĩa là tiến hành thí nghiệm?',
          'Cấu trúc ___ from one … to another: cần động từ chỉ việc đổi qua lại, không cần tân ngữ đi kèm.',
          'Từ nối “situations” với “complex tasks”: tình huống có các nhiệm vụ phức tạp trong đó. Từ nào dùng được cho tình huống, không chỉ cho vật chứa?',
          'Trạng từ đứng sau “increase” chỉ mức độ nhiều; loại từ chỉ phạm vi rộng và từ chỉ đứng trước tính từ.',
          'Động từ nào đi thẳng với giới từ “to” để chỉ kết quả? Chú ý giới từ đi kèm của từng phương án.'] },
  ] };

// TEST 2
const T2_VOCAB = {
  /* Reading Part 2 – The Tower and the Glory */
  'jam': { w: 'jam', ipa: '/dʒæm/', vi: 'ấn mạnh, nhét mạnh (chân) vào' },
  'shimmy': { w: 'shimmy', ipa: '/ˈʃɪmi/', vi: 'trườn, leo nhanh lên' },
  'contort': { w: 'contort', ipa: '/kənˈtɔːt/', vi: 'nhăn nhó, méo xệch' },
  'tier': { w: 'tier', ipa: '/tɪə/', vi: 'tầng, lớp' },
  'mount': { w: 'mount', ipa: '/maʊnt/', vi: 'trèo lên' },
  'sway': { w: 'sway', ipa: '/sweɪ/', vi: 'lắc lư, chao đảo' },
  'awkward': { w: 'awkward', ipa: '/ˈɔːkwəd/', vi: 'vụng về, lóng ngóng' },
  'adolescent': { w: 'adolescent', ipa: '/ˌædəˈlesnt/', vi: 'thanh thiếu niên' },
  'wiry': { w: 'wiry', ipa: '/ˈwaɪəri/', vi: 'gầy nhưng rắn chắc' },
  'well-built': { w: 'well-built', ipa: '/ˌwel ˈbɪlt/', vi: 'to khoẻ, vạm vỡ' },
  'physique': { w: 'physique', ipa: '/fɪˈziːk/', vi: 'vóc dáng, thân hình' },
  'appreciatively': { w: 'appreciatively', ipa: '/əˈpriːʃətɪvli/', vi: 'với vẻ tán thưởng' },
  'bask in the glory': { w: 'bask in the glory', ipa: '/ˌbɑːsk ɪn ðə ˈɡlɔːri/', vi: 'tận hưởng vinh quang' },
  'put someone straight': { w: 'put someone straight', ipa: '/ˌpʊt ˌsʌmwʌn ˈstreɪt/', vi: 'nói cho ai hiểu đúng sự thật' },
  'spindly': { w: 'spindly', ipa: '/ˈspɪndli/', vi: 'mảnh khảnh, gầy nhẳng' },
  'pride of place': { w: 'pride of place', ipa: '/ˌpraɪd əv ˈpleɪs/', vi: 'vị trí danh dự, quan trọng nhất' },
  'try-out': { w: 'try-out', ipa: '/ˈtraɪ aʊt/', vi: 'buổi thử sức' },
  'buttocks': { w: 'buttocks', ipa: '/ˈbʌtəks/', vi: 'mông' },
  'rank': { w: 'rank', ipa: '/ræŋk/', vi: 'hàng (người)' },
  'scramble': { w: 'scramble', ipa: '/ˈskræmbl/', vi: 'leo, trèo vội vàng' },
  'watchful': { w: 'watchful', ipa: '/ˈwɒtʃfl/', vi: 'chăm chú theo dõi' },
  'satisfactory': { w: 'satisfactory', ipa: '/ˌsætɪsˈfæktəri/', vi: 'đạt yêu cầu' },
  'gesture': { w: 'gesture', ipa: '/ˈdʒestʃə/', vi: 'cử chỉ (thể hiện thái độ)' },
  'bulk': { w: 'bulk', ipa: '/bʌlk/', vi: 'thân hình to lớn' },
  'pillar': { w: 'pillar', ipa: '/ˈpɪlə/', vi: 'cột trụ' },
  'rhythm section': { w: 'rhythm section', ipa: '/ˈrɪðəm ˌsekʃn/', vi: 'nhóm nhạc cụ giữ nhịp (trống, bass)' },
  'good-natured': { w: 'good-natured', ipa: '/ˌɡʊd ˈneɪtʃəd/', vi: 'vui vẻ, thiện ý' },
  'strain': { w: 'strain', ipa: '/streɪn/', vi: 'sức ép, sự căng sức' },
  'applause': { w: 'applause', ipa: '/əˈplɔːz/', vi: 'tràng vỗ tay' },
  'co-ordination': { w: 'co-ordination', ipa: '/kəʊˌɔːdɪˈneɪʃn/', vi: 'sự phối hợp (động tác)' },
  'formation': { w: 'formation', ipa: '/fɔːˈmeɪʃn/', vi: 'sự tạo thành, dựng lên' },
  'wind': { w: 'wind', ipa: '/waɪnd/', vi: 'quấn' },
  'strip': { w: 'strip', ipa: '/strɪp/', vi: 'dải (vải)' },
  'grip': { w: 'grip', ipa: '/ɡrɪp/', vi: 'bám chặt, nắm chặt' },
  'second-division': { w: 'second-division', ipa: '/ˌsekənd dɪˈvɪʒn/', vi: 'hạng hai' },
  /* Use of English Part 1 – Britain’s first shopping centre */
  'large-scale': { w: 'large-scale', ipa: '/ˌlɑːdʒ ˈskeɪl/', vi: 'quy mô lớn' },
  'supportive': { w: 'supportive', ipa: '/səˈpɔːtɪv/', vi: 'hay giúp đỡ, ủng hộ' },
};

const T2_NEW = ['sway', 'awkward', 'adolescent', 'physique', 'scramble', 'watchful', 'satisfactory', 'gesture', 'bulk', 'good-natured', 'strain', 'applause', 'grip', 'large-scale', 'supportive'];

const T2_RP2 = { id: 't2rp2', type: 'text', drag: true, part: 'Test 2',
  title: 'Reading Part 2: The Tower and the Glory',
  how: 'Seven sentences have been removed from the article. Choose from the sentences A–H the one which fits each gap (1–7). There is one extra sentence which you do not need to use.',
  tip: 'The sentence must fit <b>before and after</b> the gap. Watch linking words and pronouns (it, this, they…).', tipVi: 'Đọc cả đoạn, chọn câu khớp với ý cả trước và sau chỗ trống. Chú ý từ nối và đại từ.',
  sents: [
    'The best I could hope for was to be at the bottom, but even that honour has to be earned.',
    'So I knew that everyone at the training session that night would have cheered with {{good-natured}} delight if I had done that.',
    'But that memorable night in Figueres, despite the incredible {{strain}}, I held steady and the {{applause}} was all for me.',
    'I had been attracted to castelling because I had been told that it requires almost no skill or {{co-ordination}}.',
    'Within seconds I had assisted in the {{formation}} of a three-tier tower without really noticing what was happening.',
    'It’s not easy being the bottom man of a human pyramid.',
    'Each casteller is {{wind|wound}} into a large {{strip}} of material worn around the waist to support the back and to help the other castellers {{grip}} when they climb.',
    'The group I had joined in Figueres, near the French border, is very much a {{second-division}} outfit.',
  ],
  paras: [
    { t: '<b class="ph">The Tower and the Glory</b><br><i>Chris Wilson starts at the bottom when he joins a Spanish team making competitive human pyramids</i>' },
    { t: 'A large man {{jam|jams}} his foot in my ear and jumps on to my shoulders. He is quickly followed by another only slightly smaller gentleman who grabs my belt and {{shimmy|shimmies}} up me like a pole. Another follows. My face {{contort|contorts}} with pain as the fourth {{tier}} {{mount|mounts}} on to my back and I begin to {{sway}} dangerously. [[F]]',
      h: 'Cả đoạn tả cảnh người khác trèo lên vai, lên lưng tác giả, rất đau và chao đảo. Câu trống tóm lại cảm giác của người đứng ở vị trí đó.' },
    { t: '‘Castelling’ (making human castles) is a family sport in Catalonia. Groups normally consist of everyone from tiny children, through {{awkward}} {{adolescent|adolescents}} and {{wiry}} women, to {{well-built}} men at the bottom. [[D]] I had also heard that being overweight and unfit would not count against me. Sure enough, when I turned up for my first training session, I could sense that, for the first time in years, my ever-expanding {{physique}} was being {{appreciatively}} looked at.',
      h: 'Câu sau có “I had <b>also</b> heard…” → câu trống cũng kể một điều tác giả đã được nghe nói về môn này, và đó là lý do anh muốn tham gia.' },
    { t: 'Castelling began almost 200 years ago near Tarragona, just south of Barcelona. Out of nowhere, it seems that people suddenly began forming themselves into human towers. Since then the sport, if you can call it that, has become an expression of Catalan identity, with groups competing to build ever higher and more elegant structures.' },
    { t: '[[H]] Once or twice it has managed a six-tier tower. The top teams regularly manage eight or nine. It was my intention to add a little British beef to the group to help them reach the next level in time for the competitions to be held tomorrow in Barcelona on the National Day of Catalonia.',
      h: 'Câu sau: “Once or twice <b>it</b> has managed a six-tier tower”, rồi so sánh với “the top teams”. Câu trống phải giới thiệu một nhóm cụ thể, không thuộc loại giỏi nhất.' },
    { t: 'At first I had thought that I might like to go on top to {{bask in the glory}}, but the club’s president soon {{put someone straight|put me straight}}. He indicated a {{spindly}} little girl who looked as though she had been raised entirely on broccoli, and not much of it at that. It is she who has {{pride of place}} on top of the pyramid. [[A]] For my first {{try-out}} I was given the role of <i>segones mans</i> (second hands), which meant that I supported the wrists of the man who supported the {{buttocks}} of the first {{rank}} of the pyramid.',
      h: 'Câu trước: vị trí trên đỉnh dành cho cô bé, không phải tác giả. Câu sau: lần đầu anh chỉ được vai phụ. Câu trống nói anh có thể mong ở vị trí nào và điều kiện để có nó.' },
    { t: 'Once I had assumed my position, people began to {{scramble}} up me and on to the tower without warning. [[E]] Still, my hard work must have been appreciated because I was quickly promoted to be <i>primeres mans</i> and support the bottoms of the first level of the pyramid that we were making under the {{watchful}} eye of the artistic director.',
      h: 'Câu trước: mọi người trèo lên “without warning”. Câu trống tả điều xảy ra rất nhanh, tác giả gần như không kịp nhận ra.' },
    { t: 'My performance in the ‘hands’ section had obviously been {{satisfactory}} because at the third training session I was called forward and given the very great honour of the President’s Belt. [[G]] Being offered this belt, still warm from the very waist of the President, was a clear {{gesture}} that me and my {{bulk}} had been accepted. Finally, I had made it to the bottom of the pile.',
      h: 'Câu sau nhắc lại “this belt … warm from the very waist” → câu trống giải thích chiếc thắt lưng này là gì và dùng để làm gì.' },
    { t: 'Being a {{pillar}} in a castell is much like being a bass player in a band. You know that everyone in the crowd is cheering for the singer or the lead guitarist, no matter how important the {{rhythm section}}. When we take the stage tomorrow, no one in the crowd will know who I am, or even be able to see me down at the bottom. All their cheering will be for the little girl on top. [[C]] It felt great.',
      h: 'Câu trước: không ai thấy người đứng dưới, mọi tiếng reo hò dành cho cô bé. Câu sau “It felt great.” → câu trống kể một lần khác, ngược lại hoàn toàn.' },
  ] };

const T2_UOE1 = { id: 't2uoe1', type: 'text', part: 'Test 2',
  title: 'Use of English Part 1: Britain’s first shopping centre',
  how: 'Read the text and choose the answer (A, B, C or D) which best fits each gap. There is an example at the beginning (0).',
  tip: 'Read the whole sentence first. Many gaps test collocations and fixed phrases.', tipVi: 'Đọc cả câu (và câu sau) rồi mới chọn. Nhiều câu kiểm tra cụm từ cố định và giới từ đi kèm.',
  paras: [
    { t: '<b class="ph">Britain’s first shopping centre</b>' },
    { t: 'Brent Cross Shopping Centre in London recently celebrated its 30th anniversary, <span class="exv">rewarding</span> 36 staff who have worked there since it opened with gifts. Brent Cross was the first {{large-scale}} indoor shopping centre in Britain and many ((estimated/awaited/assessed/*predicted)) it would be a ((whole/*complete/full/true)) failure. Instead, the centre, with its 75 stores, started a shopping ((novelty/alteration/conversion/*revolution)) in Britain.',
      h: ['Động từ chỉ việc nói trước điều sẽ xảy ra trong tương lai (đi với “it would be…”).', 'Tính từ nhấn mạnh mức độ, hay đi cùng danh từ “failure” (collocation).', 'Danh từ chỉ một thay đổi rất lớn, làm đổi hẳn cách mua sắm của cả nước.'] },
    { t: '‘They said it ((took/*stood/ran/held)) no chance of becoming popular, but in the first week it was packed, you couldn’t move in here, and that’s how it’s ((stayed/*carried/moved/stuck)) on,’ said George Dorman, 68, who has been working as a fruit and vegetable sales assistant at the Waitrose store since it opened. ‘It’s a ((*great/high/large/vast)) achievement and I’ve enjoyed every ((actual/*single/individual/separate)) minute of it,’ he said. ‘The company has been very {{supportive}} and they help you ((up/on/*out/off)). It’s a very secure job.’',
      h: ['Cụm cố định “… no chance of + V-ing” = hoàn toàn không có khả năng.', 'Phrasal verb với “on” nghĩa là cứ tiếp tục như vậy.', 'Tính từ đi với “achievement” để khen một thành tựu to lớn; xem từ nào thật sự kết hợp được với danh từ này.', 'Từ nhấn mạnh đặt giữa “every” và “minute” = từng phút một, không bỏ phút nào.', 'Phrasal verb “help somebody …” = giúp ai khi họ gặp khó khăn.'] },
    { t: 'Sisters Jeanette Harris and Lydia Neidus have both been working as sales assistants at the Fenwicks store since the centre opened. Ms Neidus said: ‘The more you get involved, the more you ((develop/reach/*grow/arrive)) to love it because you’ve seen everything and you’ve ((increased/*gained/raised/expanded)) so much knowledge about it all.’ Her sister added: ‘It’s just the most wonderful achievement. I mean, I ((*feel/seem/sense/find)) as if it was ((quite/simply/hardly/*just)) yesterday when I started and I’ve loved every minute. The proof of that is that I’m still here and still working.’',
      h: ['Động từ + “to love/like something” = dần dần bắt đầu yêu thích theo thời gian.', 'Động từ đi với “knowledge” = thu được, có thêm kiến thức.', 'Động từ đi với “as if” để nói cảm giác của chính người nói (chủ ngữ là “I”).', 'Trạng từ đặt trước “yesterday” để nhấn mạnh thời gian rất gần, như mới hôm qua.'] },
  ] };

// TEST 3
const T3_VOCAB = {
  /* Reading Part 2 – Martial Arts Classes */
  'martial arts': { w: 'martial arts', ipa: '/ˌmɑːʃl ˈɑːts/', vi: 'võ thuật' },
  'apprenticeship': { w: 'apprenticeship', ipa: '/əˈprentɪʃɪp/', vi: 'thời gian học nghề (theo thầy)' },
  'pioneer (n)': { w: 'pioneer', ipa: '/ˌpaɪəˈnɪə(r)/', vi: 'người đi tiên phong' },
  'self-defence': { w: 'self-defence', ipa: '/ˌself dɪˈfens/', vi: 'sự tự vệ' },
  'enhancement': { w: 'enhancement', ipa: '/ɪnˈhɑːnsmənt/', vi: 'sự nâng cao, tăng cường' },
  'induct': { w: 'induct', ipa: '/ɪnˈdʌkt/', vi: 'kết nạp, vinh danh (vào một tổ chức)' },
  'integrate': { w: 'integrate', ipa: '/ˈɪntɪɡreɪt/', vi: 'kết hợp, hợp nhất' },
  'fast-paced': { w: 'fast-paced', ipa: '/ˌfɑːst ˈpeɪst/', vi: 'có nhịp độ nhanh' },
  'striking': { w: 'striking', ipa: '/ˈstraɪkɪŋ/', vi: '(lối) ra đòn, đánh' },
  'intellectual': { w: 'intellectual', ipa: '/ˌɪntəˈlektʃuəl/', vi: 'thuộc trí tuệ, lý trí' },
  'subconscious': { w: 'subconscious', ipa: '/ˌsʌbˈkɒnʃəs/', vi: 'thuộc tiềm thức, vô thức' },
  'subconsciously': { w: 'subconsciously', ipa: '/ˌsʌbˈkɒnʃəsli/', vi: 'một cách vô thức' },
  'constitute': { w: 'constitute', ipa: '/ˈkɒnstɪtjuːt/', vi: 'chiếm, cấu thành' },
  'reptilian': { w: 'reptilian', ipa: '/repˈtɪliən/', vi: 'thuộc loài bò sát' },
  'reflex': { w: 'reflex', ipa: '/ˈriːfleks/', vi: 'phản xạ' },
  'pre-arranged': { w: 'pre-arranged', ipa: '/ˌpriː əˈreɪndʒd/', vi: 'được sắp đặt trước' },
  'illogical': { w: 'illogical', ipa: '/ɪˈlɒdʒɪkl/', vi: 'phi lý, không theo logic' },
  'posture': { w: 'posture', ipa: '/ˈpɒstʃə(r)/', vi: 'tư thế' },
  'pressure point': { w: 'pressure point', ipa: '/ˈpreʃə pɔɪnt/', vi: 'huyệt, điểm hiểm trên cơ thể' },
  'meridian': { w: 'meridian', ipa: '/məˈrɪdiən/', vi: 'kinh mạch (trong Đông y)' },
  'disrupt': { w: 'disrupt', ipa: '/dɪsˈrʌpt/', vi: 'làm gián đoạn, phá vỡ' },
  'acupuncture': { w: 'acupuncture', ipa: '/ˈækjupʌŋktʃə(r)/', vi: 'châm cứu' },
  'disruption': { w: 'disruption', ipa: '/dɪsˈrʌpʃn/', vi: 'sự làm gián đoạn' },
  'intensify': { w: 'intensify', ipa: '/ɪnˈtensɪfaɪ/', vi: 'tăng cường, làm mạnh lên' },
  'relative ease': { w: 'relative ease', ipa: '/ˌrelətɪv ˈiːz/', vi: 'tương đối dễ dàng' },
  'formidable': { w: 'formidable', ipa: '/ˈfɔːmɪdəbl/', vi: 'đáng gờm, rất mạnh' },
  'follow someone’s lead': { w: 'follow someone’s lead', ipa: '/ˈfɒləʊ ˈsʌmwʌnz liːd/', vi: 'làm theo ai, noi gương ai' },

  /* Use of English Part 1 – Neighbours influence buying decisions */
  'objective': { w: 'objective', ipa: '/əbˈdʒektɪv/', vi: 'khách quan' },
  'solely': { w: 'solely', ipa: '/ˈsəʊlli/', vi: 'chỉ, duy nhất' },
  'merit': { w: 'merit', ipa: '/ˈmerɪt/', vi: 'ưu điểm, giá trị thật' },
  'tricky': { w: 'tricky', ipa: '/ˈtrɪki/', vi: 'khó, rắc rối' },
  'envy': { w: 'envy', ipa: '/ˈenvi/', vi: 'sự ghen tị' },
  'overwhelming': { w: 'overwhelming', ipa: '/ˌəʊvəˈwelmɪŋ/', vi: 'áp đảo, rất nhiều' },
};

const T3_NEW = ['apprenticeship', 'enhancement', 'integrate', 'intellectual', 'subconscious', 'constitute', 'reflex', 'posture', 'disrupt', 'intensify', 'formidable', 'solely', 'merit', 'envy', 'overwhelming'];

/* Paper 1 Reading Part 2 (book p. 48–49) – answers: 9G 10D 11B 12H 13E 14A 15F (C = extra) */
const T3_RP2 = { id: 't3rp2', type: 'text', drag: true, part: 'Test 3',
  title: 'Reading Part 2: Martial Arts Classes',
  how: 'Seven sentences have been removed from the article. Choose from the sentences A–H the one which fits each gap (1–7). There is one extra sentence which you do not need to use.',
  tip: 'The sentence must fit <b>before and after</b> the gap. Watch linking words and pronouns (it, this, they…).', tipVi: 'Đọc cả đoạn, chọn câu khớp với ý cả trước và sau chỗ trống. Chú ý từ nối và đại từ.',
  sents: [
    'By doing this, they are able to respond to an attack with {{relative ease}}.',
    'If that were the case, the stronger, bigger person would always win.',
    'As a result of such experiences, more and more people are taking it up.',
    'This is one of the most {{formidable}} street survival, fighting and {{self-defence}} systems ever invented.',
    'Students attending these are taught several training methods.',
    'If you take it up, you will learn how to get into this condition and you will be able to defend yourself whatever your size, age or gender.',
    'Many others have now {{follow someone’s lead|followed his lead}}.',
    'Most {{martial arts}} are not street effective.',
  ],
  paras: [
    { t: '<b class="ph">Martial Arts Classes</b><br><i>Learn an effective fighting and self-defence system</i>' },
    { t: 'Tony Chang is a martial artist who has served a long {{apprenticeship}} in both the internal and external arts. He is respected worldwide as a martial arts instructor in kenpo, t’ai chi ch’uan and chi kung and runs several of his own clubs in Manchester. He also has several training videos and DVDs to his credit. In fact, he was one of the {{pioneer (n)|pioneers}} of teaching the Martial Arts Techniques series on the worldwide web. [[G]]',
      h: 'Câu trước nói Tony là một trong những người đi đầu. Sau người đi đầu thì những người khác làm gì?' },
    { t: 'Tony is now in the process of producing what he considers to be the ‘ultimate street survival’ DVD, combining fighting and self-defence with energy (chi) development and {{enhancement}}. A few years ago, he was {{induct|inducted}} into the Martial Arts Hall of Fame for {{integrate|integrating}} his internal martial arts knowledge with the {{fast-paced}} external {{striking}} style that kenpo is noted for, and developing kenpo taiji. [[D]]',
      h: 'Câu trước vừa nhắc đến môn kenpo taiji; đoạn sau bắt đầu bằng “It is not based…”. Câu trống đánh giá môn võ này như thế nào?' },
    { t: 'It is not based purely on physical strength. [[B]] As Tony explains, ‘It is 50 per cent physical and 50 per cent in the mind. It is a scientific fact that we have three brains inside our head. As well as the {{intellectual}} brain which forms 90 per cent of our overall brain, five per cent is the artistic brain which is responsible for {{subconscious}} body movement and five per cent {{constitute|constitutes}} the {{reptilian}} brain, which is purely {{reflex}}. This is the same brain as that of all reptiles, such as snakes and crocodiles – this is our survival brain.’',
      h: 'Câu trước: môn này không chỉ dựa vào sức mạnh cơ bắp. Câu trống nói điều sẽ xảy ra nếu chỉ dựa vào sức mạnh (câu điều kiện giả định).' },
    { t: '[[H]] That is because they use the logical, intellectual brain to teach logical {{pre-arranged}} techniques. However, fighting is totally {{illogical}} and we cannot apply logic to an illogical situation, so our response to an attack must be reflex. Students achieve this in kenpo taiji by learning how to access their reptilian brain. Tony says there is no time to think in a fight situation. ‘If you stop to think, you’ll get hit,’ he explains.',
      h: 'Câu sau “That is because they use the logical brain…”: “they” là ai? Câu trống đưa ra một nhận xét chưa tốt về họ.' },
    { t: 'Tony is running beginners’ classes in kenpo taiji. [[E]] These include how to adopt certain body {{posture|postures}} which encourage energy to flow from an energy storage centre known as the <i>dan tien</i> up to the brain stem. Students are then in reptile brain mode, ready to defend themselves against any attacker. And they learn training methods designed by the ancient Chinese masters to programme this part of the brain {{subconsciously}} with correct fighting principles.',
      h: 'Câu trước nhắc đến các lớp học; câu sau “These include how to…” liệt kê những thứ được dạy. Câu trống nối hai ý đó.' },
    { t: 'In addition to using the subconscious brain, kenpo taiji also applies the principle of <i>dim mak</i>, or {{pressure point}} fighting. Perfect health is dependent on a healthy flow of chi through the body’s {{meridian|meridians}} and students learn to {{disrupt}} the flow of chi by striking dim mak ({{acupuncture}}) points along these meridians. [[A]] This is because they are using energy {{disruption}} rather than purely physical strength.',
      h: 'Câu sau “This is because they are using energy disruption…” giải thích lý do học viên làm được một việc gì đó. Việc đó là gì?' },
    { t: 'As well as being an effective fighting and self-defence system, kenpo taiji teaches students to develop and {{intensify}} the flow of their own internal energy (chi) by training in chi kung and traditional t’ai chi ch’uan, enabling them to achieve perfect health. [[F]] And in addition to that, during the classes some of the greatest martial arts secrets are revealed by Tony.',
      h: 'Câu trước kết thúc bằng “perfect health”. Câu trống nhắc lại trạng thái đó và nói người học sẽ được lợi gì; câu sau “And in addition to that” thêm một lợi ích nữa.' },
  ] };

/* Paper 3 Use of English Part 1 (book p. 54) – example 0 = C believe; answers: 1B 2A 3D 4D 5B 6C 7C 8A 9B 10C 11A 12B */
const T3_UOE1 = { id: 't3uoe1', type: 'text', part: 'Test 3',
  title: 'Use of English Part 1: Neighbours influence buying decisions',
  how: 'Read the text and choose the answer (A, B, C or D) which best fits each gap. There is an example at the beginning (0).',
  tip: 'Read the whole sentence first. Many gaps test collocations and fixed phrases.', tipVi: 'Đọc cả câu (và câu sau) rồi mới chọn. Nhiều câu kiểm tra cụm từ cố định và giới từ đi kèm.',
  paras: [
    { t: '<b class="ph">Neighbours influence buying decisions</b>' },
    { t: 'However {{objective}} we <span class="exv">believe</span> ourselves to be, most of us do not judge a product {{solely}} on its {{merit|merits}}, considering quality, value and style before making a decision. ((What’s more/*Instead/Unlike/In place)), we are easily influenced by the people around us.',
      h: ['Câu trước nói điều chúng ta KHÔNG làm, câu này nói điều chúng ta làm thật. Chọn từ nối đứng một mình ở đầu câu (có dấu phẩy) hợp với quan hệ đó.'] },
    { t: 'There is nothing ((*wrong/silly/bad/daft)) with this. It is probably a smarter way to make decisions than ((basing/trusting/supposing/*relying)) on only our own opinions. But it does make life hard for companies. They have ((ever/far/much/*long)) understood that groups of friends and relatives tend to buy the same products, but understanding the reasons has been {{tricky}}. Is it because they are so similar with ((connection/*regard/relation/concern)) to how much money they make and what television ads they watch that they independently ((reach/come/*arrive/get)) at the same decision? Or do they copy one another, perhaps ((for/as to/*out of/about)) {{envy}} or perhaps because they have shared information about the products?',
      h: ['Cụm cố định “There is nothing … with sth” = chuyện đó chẳng có vấn đề gì. Chỉ một tính từ đi được với cấu trúc này.',
          'Ngay sau chỗ trống là “on”, không có tân ngữ ở giữa. Động từ nào đi thẳng với “on”?',
          'Trạng từ đứng giữa “have” và V3, cho biết các công ty đã biết điều này từ bao giờ.',
          'Cụm cố định “with … to” = xét về, về mặt.',
          'Động từ đi với giới từ “at” + “decision” (đi đến một quyết định).',
          'Cụm giới từ chỉ nguyên nhân, đứng trước một cảm xúc (vì cảm xúc đó mà làm).'] },
    { t: 'Research in Finland recently found {{overwhelming}} evidence that neighbours have a big influence on buying decisions. When one of a person’s ten nearest neighbours bought a car, the ((*chances/potential/possibilities/forecast)) that that person would buy a car of the same brand during the next week and a half ((boosted/*rose/enlarged/lifted)) by 86 per cent. The researchers argued that it was not just a ((thing/point/*matter/fact)) of envy. Used cars seemed to attract neighbours even more than new cars. This suggested that people were not trying to ((*keep/stay/hold/follow)) up with their neighbours, they were keen to learn from them. Since used cars are less reliable, a recommendation of one can ((fiercely/*strongly/firmly/intensely)) influence a buying decision.',
      h: ['Cụm quen dùng “the … that sb will do sth” = khả năng (xác suất) ai đó sẽ làm gì.',
          'Sau chỗ trống không có tân ngữ, chỉ có “by 86 per cent”: cần động từ nội động chỉ sự tăng lên.',
          'Cụm cố định “not just a … of envy” = không chỉ đơn giản là chuyện ghen tị.',
          'Cụm động từ “… up with sb” = theo kịp, không muốn thua kém ai.',
          'Trạng từ chỉ mức độ nào kết hợp tự nhiên với động từ “influence” (collocation)?'] },
  ] };

// TEST 4
const T4_VOCAB = {
  /* Reading Part 2 – Maps of the stars */
  'terrain':        { w: 'terrain', ipa: '/təˈreɪn/', vi: 'địa hình (ở đây: “bức tranh” xã hội của thành phố)' },
  'compile':        { w: 'compile', ipa: '/kəmˈpaɪl/', vi: 'biên soạn, tập hợp (thông tin)' },
  'fixture':        { w: 'fixture', ipa: '/ˈfɪkstʃə/', vi: 'thứ quen thuộc, lúc nào cũng có mặt' },
  'pioneer':        { w: 'pioneer', ipa: '/ˌpaɪəˈnɪə/', vi: 'đi tiên phong, là người đầu tiên làm' },
  'icon':           { w: 'icon', ipa: '/ˈaɪkɒn/', vi: 'biểu tượng, thần tượng (người rất nổi tiếng)' },
  'vanish':         { w: 'vanish', ipa: '/ˈvænɪʃ/', vi: 'biến mất' },
  'copyright':      { w: 'copyright', ipa: '/ˈkɒpiraɪt/', vi: 'bản quyền' },
  'asterisk':       { w: 'asterisk', ipa: '/ˈæstərɪsk/', vi: 'dấu hoa thị (*)' },
  'denote':         { w: 'denote', ipa: '/dɪˈnəʊt/', vi: 'biểu thị, có nghĩa là' },
  'mirror':         { w: 'mirror', ipa: '/ˈmɪrə/', vi: 'phản ánh (giống như tấm gương)' },
  'real estate':    { w: 'real estate', ipa: '/ˈrɪəl ɪsteɪt/', vi: 'bất động sản (nhà đất)' },
  'prospective':    { w: 'prospective', ipa: '/prəˈspektɪv/', vi: 'tiềm năng, có thể sẽ (mua)' },
  'sprawling':      { w: 'sprawling', ipa: '/ˈsprɔːlɪŋ/', vi: 'rộng mênh mông, trải dài' },
  'refreshments':   { w: 'refreshments', ipa: '/rɪˈfreʃmənts/', vi: 'đồ ăn nhẹ và thức uống' },
  'urge':           { w: 'urge', ipa: '/ɜːdʒ/', vi: 'thúc giục, khuyên mạnh mẽ' },
  'stardom':        { w: 'stardom', ipa: '/ˈstɑːdəm/', vi: 'địa vị ngôi sao, sự nổi tiếng' },
  'seek':           { w: 'seek', ipa: '/siːk/', vi: 'tìm kiếm' },
  'legendary':      { w: 'legendary', ipa: '/ˈledʒəndri/', vi: 'huyền thoại, cực kỳ nổi tiếng' },
  'promotional':    { w: 'promotional', ipa: '/prəˈməʊʃənl/', vi: 'để quảng cáo' },
  'gimmick':        { w: 'gimmick', ipa: '/ˈɡɪmɪk/', vi: 'chiêu trò (để gây chú ý)' },
  'profoundly':     { w: 'profoundly', ipa: '/prəˈfaʊndli/', vi: 'một cách sâu sắc' },
  'modest':         { w: 'modest', ipa: '/ˈmɒdɪst/', vi: 'giản dị, không sang trọng' },
  'grubby':         { w: 'grubby', ipa: '/ˈɡrʌbi/', vi: 'bẩn thỉu, nhếch nhác' },

  /* Use of English Part 1 – She studies while he plays */
  'termite':        { w: 'termite', ipa: '/ˈtɜːmaɪt/', vi: 'con mối' },
  'poke':           { w: 'poke', ipa: '/pəʊk/', vi: 'chọc, thọc (que vào lỗ)' },
  'mound':          { w: 'mound', ipa: '/maʊnd/', vi: 'ụ đất, gò (tổ mối)' },
  'get at':         { w: 'get at', ipa: '/ˈɡet æt/', vi: 'với tới, lấy được (thứ khó lấy)' },
  'findings':       { w: 'findings', ipa: '/ˈfaɪndɪŋz/', vi: 'kết quả nghiên cứu' },
};

const T4_NEW = ['terrain', 'compile', 'vanish', 'denote', 'prospective', 'sprawling', 'urge', 'stardom', 'seek', 'gimmick', 'profoundly', 'modest', 'grubby', 'poke', 'findings'];

const T4_RP2 = { id: 't4rp2', type: 'text', drag: true, part: 'Test 4',
  title: 'Reading Part 2: Maps of the stars',
  how: 'Seven sentences have been removed from the article. Choose from the sentences A–H the one which fits each gap (1–7). There is one extra sentence which you do not need to use.',
  tip: 'The sentence must fit <b>before and after</b> the gap. Watch linking words and pronouns (it, this, they…).', tipVi: 'Đọc cả đoạn, chọn câu khớp với ý cả trước và sau chỗ trống. Chú ý từ nối và đại từ.',
  sents: [
    'As they do so, they give advice to the tourists on star safaris through the lime green landscape of Beverly Hills.',
    'Studios like Paramount published the names and addresses of its stars on theirs, and businesses distributed them as a {{promotional}} {{gimmick}}.',
    'Others, however, say that the star maps are still an essential part of Hollywood and the film world.',
    'More {{profoundly}}, perhaps, the maps suggest the temporary nature of fame.',
    'Early film stars like Lillian Gish lived in {{modest}}, somewhat {{grubby}} rooming houses, taking street cars to and from the studio.',
    'Updated regularly, they are still for sale at the corner of Sunset Boulevard and Baroda Drive.',
    'And so a map was needed.',
    'It is the oldest continuously published star map and one of a half-dozen or so maps of varying degrees of accuracy and spelling correctness sold today.',
  ],
  paras: [
    { t: '<b class="ph">Maps of the stars</b>' },
    { t: 'Ever since the 1910s, when film-makers like Cecil B. DeMille first set up shop in Hollywood, mapmakers, the explorers of the city’s social {{terrain}}, have been {{compile|compiling}} that only-in-Los Angeles {{fixture}}, maps showing the locations of the fabulous homes of the stars. Collectively, they form an unofficial version of the Oscars, reflecting who’s in and who’s out in the film world. ‘Each one looks different,’ says Linda Welton, whose grandfather and mother {{pioneer|pioneered}} these maps. [[F]] Former {{icon|icons}} {{vanish}} from them, new ones appear on them, and some of the truly greats are permanent fixtures on them.',
      h: 'Câu sau dùng “them” để chỉ các tấm bản đồ và nói người nổi tiếng xuất hiện / biến mất trên đó. Câu trống phải nói về các tấm bản đồ ngày nay.' },
    { t: 'In 1933, noticing the steady stream of tourists drifting westward to follow the stars from Hollywood to Beverly Hills, the nearby district where most of the stars went to live, Ms Welton’s grandfather, Wesley G Lake, obtained a {{copyright}} for his <i>Guide to Starland Estates and Mansions</i>. [[H]] For 40 years Ms Welton’s mother, Vivienne E Welton, sold maps just down the road from Gary Cooper’s place at 200 Baroda*. The {{asterisk}} indicates that it was the actor’s final home, as opposed to a plus sign ({{denote|denoting}} a former home) or a zero (for no view from the street).',
      h: 'Câu trước giới thiệu tấm bản đồ do ông ngoại bà Welton đăng ký bản quyền. Câu trống nói thêm điều đặc biệt của chính tấm bản đồ ấy so với các bản đồ khác hiện nay.' },
    { t: '‘My grandfather asked Mom to talk to the gardeners to find out where the stars lived,’ Ms Welton recalls. ‘She’d say: “Oh, this is a beautiful garden. Who lives here?” Who would suspect a little girl?’ Ms Welton and her crew now sell about 10,000 maps a year from a folding chair parked curbside six days a week.' },
    { t: '[[A]]',
      h: 'Đoạn trước kể bà Welton và nhóm của mình ngồi bán bản đồ bên lề đường. Câu trống kể họ làm thêm việc gì trong lúc bán.' },
    { t: 'The evolution of the maps {{mirror|mirrors}} both the Hollywood publicity machine and {{real estate}} and tourism development. [[E]] The first celebrity home, according to Marc Wanamaker, a historian and a founder of the Westwood and Beverly Hills Historical Societies, belonged to the artist Paul de Longpre. He had a luxuriously-landscaped house at Cahuenga Avenue and Hollywood and real estate agents would take {{prospective}} clients past it on tours.',
      h: 'Câu sau nói về ngôi nhà người nổi tiếng “đầu tiên”. Câu trống phải nói về nơi ở của các ngôi sao thời kỳ rất sớm, trước khi có những ngôi nhà sang trọng.' },
    { t: 'Although it is not known for certain who published the first map, by the mid-1920s all sorts of people were producing them. [[B]]',
      h: 'Câu trước nói giữa thập niên 1920 “all sorts of people” đều làm bản đồ. Câu trống đưa ví dụ cụ thể: ai đã làm và làm để làm gì.' },
    { t: 'One of the most famous of the early maps was produced to show the location of Pickfair, the {{sprawling}} home of the newly married stars Mary Pickford and Douglas Fairbanks Sr, and the homes of some of their star friends. During World War I, they opened their home to serve {{refreshments}} to soldiers. As Vivienne Welton once explained in an interview with <i>Mercator’s World</i>, a map and cartography magazine. ‘She {{urge|urged}} a few friends to do the same. [[G]]’',
      h: 'Câu trống vẫn nằm trong lời trích dẫn và là kết quả của việc nhiều ngôi sao cùng mở cửa nhà cho binh lính (nhiều nhà, nhiều địa chỉ khác nhau…).' },
    { t: 'For over 40 years, people have marched toward the corner of Sunset and Baroda with hand-painted yellow signs saying: ‘Star Maps, 2 blocks’, ‘Star Maps, 1 block’, ‘Star Maps here’. The maps reflect the shifting geography of {{stardom}} as celebrities, {{seek|seeking}} escape from over-enthusiastic fans, some with ill intentions, have moved out to Pacific Palisades or the Pacific Coast Highway in Malibu. [[D]] {{legendary|Legendary}} stars – Garbo, Monroe, Chaplin – remain on them. Others, however, hang on for about a decade and then vanish.',
      h: 'Hai câu sau là ví dụ: có ngôi sao ở mãi trên bản đồ, có người chỉ ở khoảng mười năm rồi biến mất. Câu trống nêu một ý khái quát mà hai câu này minh hoạ.' },
  ] };

const T4_UOE1 = { id: 't4uoe1', type: 'text', part: 'Test 4',
  title: 'Use of English Part 1: She studies while he plays',
  how: 'Read the text and choose the answer (A, B, C or D) which best fits each gap. There is an example at the beginning (0).',
  tip: 'Read the whole sentence first. Many gaps test collocations and fixed phrases.', tipVi: 'Đọc cả câu (và câu sau) rồi mới chọn. Nhiều câu kiểm tra cụm từ cố định và giới từ đi kèm.',
  paras: [
    { t: '<b class="ph">She studies while he plays: true of children and chimps</b>' },
    { t: 'Little girls watch and learn, little boys don’t pay <span class="exv">attention</span> and play around. At least, this seems to be the ((*case/matter/fact/event)) with chimpanzees, according to new research.',
      h: ['Cụm cố định “this seems to be the … with sb/sth” = điều này cũng đúng với ai / cái gì.'] },
    { t: 'Chimpanzees in the wild ((delight/enjoy/*like/fancy)) to snack on {{termite|termites}}, and youngsters learn to fish for them by {{poke|poking}} long sticks and other ((relative/connected/close/*similar)) tools into the {{mound|mounds}} that large groups of termites build. Researchers found that ((*on/by/at/for)) average female chimps in the Gombe National Park in Tanzania learnt how to do termite fishing at the age of 31 months, more than two years earlier than the males.',
      h: ['Sau chỗ trống là “to + V”: chọn động từ chỉ sở thích đi được với “to snack” (các từ khác thường đi với V-ing hoặc cấu trúc khác).',
          'Các dụng cụ khác có hình dạng / công dụng giống như que dài; tính từ nào đứng một mình trước danh từ với nghĩa này?',
          'Cụm giới từ cố định “… average” = tính trung bình.'] },
    { t: 'The females seem to learn by watching their mothers. Researcher Dr. Elisabeth V. Lonsdorf, director of field conservation at the Lincoln Park Zoo in Chicago, said that it is ((ordinary/regular/*typical/frequent)) to find that, when a young male and female are near a mound, ‘she’s really focusing on termite fishing and he’s spinning himself round ((with/*in/to/through)) circles.’ Dr. Lansdorf and colleagues are studying chimpanzees at the zoo with a new, ((*specially/particularly/singly/distinctly)) created termite mound, filled with mustard ((other/else/*rather/instead)) than termites. On the first day, adult females were {{get at|getting at}} the mustard and a young female watched carefully and began to ((*pick up/find out/come to/take on)) the skills. Two young males did not do as well as the females – one simply sat next to his mother and tried to ((rob/grasp/grip/*steal)) some mustard from her, Dr. Lansdorf said. The behaviour of both sexes may seem ((acquainted/*familiar/recognized/known)) to many parents, she said, adding, ‘The sex differences we found in the chimps are ((corresponding/alike/*identical/matching)) to some of the {{findings}} from human child development research.’',
      h: ['Cấu trúc “it is … to find that…”: cần tính từ nghĩa là điều thường thấy, đặc trưng của loài đó.',
          'Cụm cố định “go / spin round … circles” = xoay vòng vòng: giới từ nào đứng trước “circles”?',
          'Trạng từ đi với “created / designed / made” nghĩa là được làm riêng cho một mục đích.',
          'Cấu trúc “A … than B” = A chứ không phải B (chú ý chữ “than” ngay sau chỗ trống).',
          'Phrasal verb nghĩa là học được một kỹ năng một cách tự nhiên nhờ quan sát.',
          'Lấy cái gì “from her” mà không được phép: động từ nào có tân ngữ là đồ vật + “from sb”? (rob thì tân ngữ là người).',
          'Tính từ đi với “to sb”, nghĩa là ai đó đã thấy nhiều lần rồi (acquainted đi với “with”).',
          'Cần tính từ đi với “to” nghĩa là giống nhau hoàn toàn; “alike” không có “to” theo sau.'] },
  ] };

/* ---------- TỪ MỚI (gộp 4 test) ---------- */
const VOCAB = Object.assign({}, T1_VOCAB, T2_VOCAB, T3_VOCAB, T4_VOCAB);

/* ---------- MÀN CHƠI: mỗi màn 2 test ---------- */
const tests = (a, b) => [Object.assign({}, a.rp2, { part: 'Test ' + a.n }), Object.assign({}, a.uoe1, { part: '' }),
  Object.assign({}, b.rp2, { part: 'Test ' + b.n }), Object.assign({}, b.uoe1, { part: '' })];
const T = n => ({ n, rp2: eval('T' + n + '_RP2'), uoe1: eval('T' + n + '_UOE1') });
const LESSONS = {
  1: [{
    kind: 'Tests', icon: '📝', code: 'Tests 1 & 2', title: 'Reading Part 2 + Use of English Part 1',
    copy: false,
    newWords: [...new Set(T1_NEW.concat(T2_NEW))],
    ex: tests(T(1), T(2)),
  }],
  2: [{
    kind: 'Tests', icon: '📝', code: 'Tests 3 & 4', title: 'Reading Part 2 + Use of English Part 1',
    copy: false,
    newWords: [...new Set(T3_NEW.concat(T4_NEW))],
    ex: tests(T(3), T(4)),
  }],
};

/* Boss fight / Side quest: chưa có (cô giao thêm thì soạn giống trang B2 First). */
const BOSSES = [];
const SIDEQUESTS = [];

// Tuần đang mở = số lớn nhất giữa OPEN_WEEK_SET và các mục OPEN_DATES đã tới ngày (giờ VN) + đã có bài
// Tài khoản tester (thedukeofgamers) luôn thấy MỌI tuần đã có bài, kể cả tuần chưa tới ngày mở. Học sinh khác không đổi.
const TESTERS_OPEN_ALL = ['thedukeofgamers'];
const IS_TESTER = (() => { try { return ['yumi-auth-grad', 'yumi-auth'].some(k => { const a = JSON.parse(localStorage.getItem(k) || 'null'); return !!(a && a.me && TESTERS_OPEN_ALL.includes(String(a.me.user || '').toLowerCase())); }); } catch (e) { return false; } })();
const OPEN_WEEK = IS_TESTER ? Math.max(OPEN_WEEK_SET, ...Object.keys(LESSONS).map(Number).filter(n => n > 0)) : Object.keys(OPEN_DATES).reduce((w, k) => (+k > w && LESSONS[k] && Date.parse(OPEN_DATES[k] + 'T00:00:00+07:00') <= Date.now() ? +k : w), OPEN_WEEK_SET);
