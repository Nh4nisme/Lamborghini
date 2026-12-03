const CONDENSED = { fontFamily: "'Barlow Condensed', sans-serif" };
const BODY = { fontFamily: 'Barlow, sans-serif' };

const milestones = [
  { year: '1963', title: 'KHỞI NGUỒN', description: 'Ferruccio Lamborghini thành lập công ty tại Sant’Agata Bolognese.', nodeId: '8:49536' },
  { year: '1964', title: '350 GT', description: 'Mẫu xe thương mại đầu tiên mở ra câu chuyện Grand Touring huyền thoại.', nodeId: '8:49541' },
  { year: '1966', title: 'MIURA', description: 'Định nghĩa lại khái niệm siêu xe thể thao hiện đại.', nodeId: '8:49546' },
  { year: '1971', title: 'COUNTACH', description: 'Ngôn ngữ thiết kế táo bạo cho một kỷ nguyên mới.', nodeId: '8:49551' },
  { year: '1990', title: 'DIABLO', description: 'Chương mới trong dòng chảy thiết kế không thể nhầm lẫn.', nodeId: '8:49556' },
  { year: '2003', title: 'GALLARDO / CENTRO STILE', description: 'Mẫu xe mới cùng sự ra đời của trung tâm thiết kế Centro Stile.', nodeId: '8:49561' },
  { year: '2011', title: 'AVENTADOR', description: 'Huyền thoại động cơ V12 bước sang thế hệ mới.', nodeId: '8:49566' },
  { year: '2014', title: 'HURACÁN', description: 'Biểu đạt mới của siêu xe thể thao thuần khiết.', nodeId: '8:49571' },
  { year: '2018', title: 'URUS', description: 'Mở rộng chân trời với khái niệm Super SUV đầu tiên.', nodeId: '8:49576' },
  { year: '2024', title: 'URUS SE / TEMERARIO', description: 'Điện hóa định hình chương tiếp theo của thương hiệu.', nodeId: '8:49581' },
];

const brandValues = [
  { id: '8:49590', title: 'BẢN LĨNH' },
  { id: '8:49591', title: 'ĐỘT PHÁ' },
  { id: '8:49592', title: 'NGUYÊN BẢN' },
];

const companyResources = [
  { id: '8:49640', title: 'HỒ SƠ CÔNG TY' },
  { id: '8:49641', title: 'TRÁCH NHIỆM XÃ HỘI' },
  { id: '8:49642', title: 'NGHỀ NGHIỆP & TÀI CHÍNH' },
];

export default function AboutBrandPage() {
  return (
    <div data-node-id="8:49499" className="min-h-screen bg-lambo-bold-black text-[#e5e5e5] font-sans pb-20">
      <section data-node-id="8:49501" aria-label="Cinematic hero" className="relative overflow-hidden h-[720px]">
        <img
          data-node-id="8:49502"
          src="/about-brand/hero-campaign.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div data-node-id="8:49503" className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[120px] h-full">
          <div data-node-id="8:49504" className="absolute left-4 sm:left-6 lg:left-[120px] top-[240px] w-full max-w-[650px]">
            <div
              data-node-id="8:49505"
              className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase"
              style={BODY}
            >
              THƯƠNG HIỆU / SANT’AGATA BOLOGNESE, Ý
            </div>
            <h1
              data-node-id="8:49506"
              className="mt-10 text-5xl sm:text-7xl lg:text-[80px] lg:leading-[80px] font-bold uppercase text-white tracking-[-0.01em] leading-[0.95]"
              style={CONDENSED}
            >
              DÁM VƯỢT
              <br />
              MỌI GIỚI HẠN.
            </h1>
          </div>
          <div
            data-node-id="8:49510"
            className="absolute left-4 right-4 sm:left-6 sm:right-6 lg:left-[120px] lg:right-[120px] bottom-6 flex justify-between text-xs font-semibold tracking-[0.08em] text-lambo-secondary uppercase"
            style={BODY}
          >
            <span data-node-id="8:49511">01 / 03</span>
            <span data-node-id="8:49512">CUỘN ĐỂ KHÁM PHÁ ↓</span>
          </div>
        </div>
      </section>

      <section data-node-id="8:49513" aria-label="Giới thiệu thương hiệu" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[120px] pt-24 pb-14">
        <div data-node-id="8:49515" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
          VỀ THƯƠNG HIỆU
        </div>
        <h2
          data-node-id="8:49516"
          className="mt-10 text-5xl sm:text-7xl lg:text-[80px] lg:leading-[80px] font-bold uppercase text-white leading-[0.95]"
          style={CONDENSED}
        >
          MỘT BẢN NĂNG.
          <br />
          TỪ NĂM 1963.
        </h2>
        <p
          data-node-id="8:49518"
          className="mt-14 max-w-[680px] text-lg leading-7 text-[#e5e5e5]"
          style={BODY}
        >
          Bắt nguồn từ khát vọng của Ferruccio Lamborghini tại Sant’Agata Bolognese, câu chuyện của chúng tôi là hành trình của những ý tưởng táo bạo, bản lĩnh kỹ thuật và niềm tin không thỏa hiệp vào thiết kế.
        </p>
      </section>

      <section data-node-id="8:49519" aria-label="Từ những ngày đầu" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[660px_476px] lg:justify-between gap-12 items-center">
          <div data-node-id="8:49521" className="overflow-hidden">
            <img
              data-node-id="8:49523"
              src="/about-brand/concept-story.jpg"
              alt=""
              className="w-full h-auto aspect-[660/480] object-cover"
            />
          </div>
          <div data-node-id="8:49524" className="lg:mt-16">
            <div data-node-id="8:49525" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
              01 / TỪ NHỮNG NGÀY ĐẦU
            </div>
            <h3
              data-node-id="8:49526"
              className="mt-10 text-5xl font-bold uppercase leading-[52px] text-white"
              style={CONDENSED}
            >
              MỘT VÙNG ĐẤT.
              <br />
              MỘT TẦM NHÌN. MỘT DI SẢN.
            </h3>
            <p data-node-id="8:49527" className="mt-10 text-lg leading-7 text-[#e5e5e5]" style={BODY}>
              Năm 1963, Ferruccio Lamborghini thành lập công ty với khát vọng kiến tạo những chiếc xe phi thường. Từ những mẫu Grand Tourer đầu tiên đến các siêu xe thể thao điện hóa ngày nay, Sant’Agata Bolognese vẫn là cái nôi của tầm nhìn ấy.
            </p>
          </div>
        </div>
      </section>

      <section data-node-id="8:49529" aria-label="Dòng thời gian di sản" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 pt-20 pb-24">
        <div data-node-id="8:49530" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2" style={BODY}>
          02 / CỘT MỐC LỊCH SỬ
        </div>
        <h2 data-node-id="8:49531" className="text-5xl font-bold uppercase leading-[52px] text-white" style={CONDENSED}>
          TƯƠNG LAI ĐƯỢC XÂY TỪ
          <br />
          QUÁ KHỨ RỰC RỠ.
        </h2>

        <figure data-node-id="8:49532" className="mt-16">
          <img
            data-node-id="8:49533"
            src="/about-brand/heritage.jpg"
            alt="Di sản / hình ảnh ý tưởng mang dấu ấn nguyên bản"
            className="w-full h-auto aspect-[1200/440] object-cover"
          />
          <figcaption data-node-id="8:49534" className="mt-3 text-xs leading-4 text-[#a3a3a3]" style={BODY}>
            Di sản / hình ảnh ý tưởng mang dấu ấn nguyên bản qua từng thời kỳ
          </figcaption>
        </figure>

        <ol data-node-id="8:49535" className="mt-16">
          {milestones.map((item) => (
            <li
              key={item.year}
              data-node-id={item.nodeId}
              className="border border-[#1a1a1a] hover:border-lambo-primary/50 bg-lambo-dark-light transition-colors px-6 py-6 flex flex-col md:flex-row md:items-start gap-4 md:gap-0 -mt-px first:mt-0"
            >
              <span className="md:w-32 text-[36px] leading-10 font-semibold text-lambo-primary shrink-0" style={CONDENSED}>
                {item.year}
              </span>
              <div className="md:ml-10">
                <h3 className="text-[28px] leading-8 font-semibold uppercase text-white" style={CONDENSED}>
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-5 text-[#a3a3a3]" style={BODY}>
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section data-node-id="8:49586" aria-label="Giá trị thương hiệu" className="bg-lambo-dark py-20 border-y border-[#1a1a1a]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0">
          <div data-node-id="8:49587" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2" style={BODY}>
            03 / GIÁ TRỊ CỐT LÕI
          </div>
          <h2 data-node-id="8:49588" className="text-5xl font-bold uppercase leading-[52px] text-white" style={CONDENSED}>
            BẢN LĨNH. ĐỘT PHÁ. NGUYÊN BẢN.
          </h2>
          <div data-node-id="8:49589" className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {brandValues.map((value) => (
              <article
                key={value.id}
                data-node-id={value.id}
                className="border border-[#1a1a1a] hover:border-lambo-primary/50 bg-lambo-dark-light transition-colors p-8 min-h-[297px] flex flex-col justify-end"
              >
                <h3 className="text-[32px] leading-8 font-semibold uppercase text-white" style={CONDENSED}>
                  {value.title}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section data-node-id="8:49593" aria-label="Centro Stile" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[476px_660px] lg:justify-between gap-12 items-center">
          <div data-node-id="8:49595" className="lg:mt-16 order-2 lg:order-1">
            <div data-node-id="8:49596" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
              04 / CENTRO STILE
            </div>
            <h3
              data-node-id="8:49597"
              className="mt-10 text-5xl font-bold uppercase leading-[52px] text-white"
              style={CONDENSED}
            >
              THIẾT KẾ LÀ
              <br />
              NGÔN NGỮ CỦA CHÚNG TÔI.
            </h3>
            <p data-node-id="8:49598" className="mt-10 text-lg leading-7 text-[#e5e5e5]" style={BODY}>
              Tỷ lệ chuẩn xác. Đường nét sắc sảo. Bề mặt thuần khiết. Centro Stile chuyển hóa DNA thiết kế đặc trưng vào từng mẫu xe mới, từ nét phác thảo đầu tiên đến hình khối hoàn thiện. Dấu ấn hình lục giác và chữ Y kết nối dòng chảy sáng tạo không ngừng.
            </p>
          </div>
          <div data-node-id="8:49600" className="order-1 lg:order-2 overflow-hidden">
            <img
              data-node-id="8:49602"
              src="/about-brand/design-stage.jpg"
              alt=""
              className="w-full h-auto aspect-[660/480] object-cover"
            />
          </div>
        </div>
      </section>

      <section data-node-id="8:49603" aria-label="Quy trình thiết kế" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 pb-20">
        <div data-node-id="8:49604" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { id: '8:49605', eyebrow: '01 / PHÁC THẢO', description: 'Ý tưởng thành hình qua tỷ lệ cân đối và chủ đích sáng tạo rõ nét.' },
            { id: '8:49608', eyebrow: '02 / ĐIÊU KHẮC', description: 'Bề mặt, khối hình và ánh sáng được nghiên cứu qua mô hình thực tế.' },
            { id: '8:49611', eyebrow: '03 / HOÀN THIỆN', description: 'Thiết kế và kỹ thuật hội tụ trong từng chi tiết chính xác và giàu công năng.' },
          ].map((stage) => (
            <div key={stage.id} data-node-id={stage.id} className="border-t border-[#1a1a1a] pt-6">
              <div className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
                {stage.eyebrow}
              </div>
              <p className="mt-6 text-lg leading-7 text-[#e5e5e5]" style={BODY}>
                {stage.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section data-node-id="8:49614" aria-label="Đổi mới" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-[660px_476px] lg:justify-between gap-12 items-center">
          <div data-node-id="8:49616" className="overflow-hidden">
            <img
              data-node-id="8:49618"
              src="/about-brand/innovation.jpg"
              alt=""
              className="w-full h-auto aspect-[660/480] object-cover"
            />
          </div>
          <div data-node-id="8:49619" className="lg:mt-16">
            <div data-node-id="8:49620" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
              05 / ĐỔI MỚI CÔNG NGHỆ
            </div>
            <h3
              data-node-id="8:49621"
              className="mt-10 text-5xl font-bold uppercase leading-[52px] text-white"
              style={CONDENSED}
            >
              NĂNG LƯỢNG MỚI.
              <br />
              CÙNG MỘT BẢN NĂNG.
            </h3>
            <p data-node-id="8:49622" className="mt-10 text-lg leading-7 text-[#e5e5e5]" style={BODY}>
              Điện hóa mở ra những chân trời mới cho hiệu năng và cảm xúc. Revuelto, Urus SE và Temerario thể hiện những sắc thái khác nhau trên hành trình ấy, nơi thiết kế và kỹ thuật cùng hướng đến trải nghiệm lái đột phá.
            </p>
          </div>
        </div>
      </section>

      <section data-node-id="8:49624" aria-label="Đường đua Motorsport" className="relative overflow-hidden h-[560px]">
        <img
          data-node-id="8:49625"
          src="/about-brand/closing-campaign.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div data-node-id="8:49626" className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/70 to-black/30" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-[120px] h-full">
          <div data-node-id="8:49627" className="absolute left-4 sm:left-6 lg:left-[120px] top-[168px] max-w-[650px]">
            <div data-node-id="8:49628" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase" style={BODY}>
              06 / ĐƯỜNG ĐUA MOTORSPORT
            </div>
            <h2
              data-node-id="8:49629"
              className="mt-10 text-5xl sm:text-7xl lg:text-[80px] lg:leading-[80px] font-bold uppercase text-white leading-[0.95]"
              style={CONDENSED}
            >
              ĐƯỜNG ĐUA.
              <br />
              NƠI KIỂM CHỨNG ĐỈNH CAO.
            </h2>
          </div>
          <div
            data-node-id="8:49633"
            className="absolute left-4 right-4 sm:left-6 sm:right-6 lg:left-[120px] lg:right-[120px] bottom-6 flex justify-between text-xs font-semibold tracking-[0.08em] text-lambo-secondary uppercase"
            style={BODY}
          >
            <span data-node-id="8:49634">01 / 03</span>
            <span data-node-id="8:49635">CUỘN ĐỂ KHÁM PHÁ ↓</span>
          </div>
        </div>
      </section>

      <section data-node-id="8:49636" aria-label="Về tập đoàn" className="bg-lambo-bold-black max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0 pt-20 pb-20">
        <div data-node-id="8:49637" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2" style={BODY}>
          07 / TẬP ĐOÀN
        </div>
        <h2 data-node-id="8:49638" className="text-5xl font-bold uppercase leading-[52px] text-white" style={CONDENSED}>
          PHÍA SAU NHỮNG ĐIỀU PHI THƯỜNG.
        </h2>
        <div data-node-id="8:49639" className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {companyResources.map((resource) => (
            <article
              key={resource.id}
              data-node-id={resource.id}
              className="border border-[#1a1a1a] hover:border-lambo-primary/50 bg-lambo-dark-light transition-colors p-8 min-h-[297px] flex flex-col justify-end"
            >
              <h3 className="text-[32px] leading-8 font-semibold uppercase text-white" style={CONDENSED}>
                {resource.title}
              </h3>
            </article>
          ))}
        </div>
      </section>

      <section data-node-id="8:49643" aria-label="Lời mời kết nối" className="bg-lambo-dark py-20 border-t border-[#1a1a1a]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-0">
          <div data-node-id="8:49644" className="text-xs font-semibold tracking-[0.08em] text-lambo-primary uppercase mb-2" style={BODY}>
            VƯỢT NGOÀI MỌI KỲ VỌNG
          </div>
          <h2 data-node-id="8:49645" className="text-5xl font-bold uppercase leading-[52px] text-white" style={CONDENSED}>
            TRỞ THÀNH MỘT PHẦN CỦA CÂU CHUYỆN.
          </h2>
          <p data-node-id="8:49646" className="mt-6 text-lg leading-7 text-[#a3a3a3]" style={BODY}>
            Khám phá cấu hình xe của riêng bạn hoặc bắt đầu trò chuyện cùng showroom gần nhất.
          </p>
        </div>
      </section>
    </div>
  );
}
