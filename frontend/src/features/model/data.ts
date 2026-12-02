export interface ModelSpec {
  parameter: string;
  value: string;
  unit: string;
  context: string;
  category: 'performance' | 'engine' | 'dimension' | 'hybrid';
}

export interface Hotspot {
  id: string;
  name: string;
  x: number; // percentage from left
  y: number; // percentage from top
  title: string;
  description: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

export interface CarModelData {
  id: string;
  name: string;
  tagline: string;
  proposition: string;
  introduction: string;
  /** Giá khởi điểm (VND) của phiên bản đại diện, lấy từ xe.giaKhoiDiem */
  referencePrice?: number;
  heroHeadline: string;
  heroImage: string;
  stats: {
    combinedPower: { value: string; unit: string; label: string };
    acceleration: { value: string; unit: string; label: string };
    topSpeed: { value: string; unit: string; label: string };
    engineSpeed: { value: string; unit: string; label: string };
  };
  powertrain: {
    headline: string;
    story: string;
    image: string;
    displacement: string;
    turbos: string;
    electricMotors: string;
    transmission: string;
  };
  engineering: {
    ldvi: {
      title: string;
      headline: string;
      description: string;
    };
    spaceframe: {
      title: string;
      headline: string;
      description: string;
    };
    technologyCards?: Array<{
      title: string;
      description: string;
      tag?: string;
    }>;
  };
  aerodynamics: {
    tag: string;
    headline: string;
    story: string;
    image: string;
    hotspots: Hotspot[];
  };
  soundStudy: {
    tag: string;
    title: string;
    description: string;
    image: string;
  };
  interior: {
    tag: string;
    headline: string;
    story: string;
    image: string;
  };
  gallery: GalleryItem[];
  rearImage: string;
  specifications: ModelSpec[];
  adPersonam: {
    tag: string;
    headline: string;
    description: string;
    image: string;
  };
}

export const defaultSupercarData: CarModelData = {
  id: 'temerario',
  name: 'TEMERARIO',
  tagline: 'SIÊU XE THỂ THAO HYBRID ĐẬM CHẤT Ý',
  proposition: '',
  introduction: '',
  heroHeadline: '',
  heroImage: '/images/hero-car.jpg',
  stats: {
    combinedPower: {
      value: '920',
      unit: 'CV',
      label: 'TỔNG CÔNG SUẤT TỐI ĐA',
    },
    acceleration: {
      value: '2.7',
      unit: 's',
      label: 'TĂNG TỐC 0-100 KM/H',
    },
    topSpeed: {
      value: '343',
      unit: 'km/h',
      label: 'TỐC ĐỘ TỐI ĐA',
    },
    engineSpeed: {
      value: '10.000',
      unit: 'vòng/phút',
      label: 'VÒNG TUA ĐỘNG CƠ',
    },
  },
  powertrain: {
    headline: '',
    story: '',
    image: '/images/powertrain-engine.jpg',
    displacement: 'V8 4.0L tăng áp kép',
    turbos: 'Hai turbo Twin-Scroll bố trí Hot-V',
    electricMotors: '3 mô-tơ điện từ thông dọc trục',
    transmission: 'Hộp số ly hợp kép 8 cấp đặt ngang',
  },
  engineering: {
    ldvi: {
      title: 'LDVI 2.0',
      headline: 'ĐỘNG LỰC HỌC TÍCH HỢP',
      description: 'Hệ thống điều khiển động lực học tiên tiến, phối hợp dẫn động bốn bánh, phân bổ mô-men xoắn và khí động học chủ động.',
    },
    spaceframe: {
      title: 'SPACEFRAME',
      headline: 'KHUNG LIỀN KHỐI SỢI CARBON',
      description: 'Kiến trúc khung nhôm và carbon mang lại độ cứng vững, an toàn và phân bổ trọng lượng vượt trội.',
    },
    technologyCards: [
      {
        title: 'LDVI 2.0',
        description: 'Hệ thống điều khiển động lực học tiên tiến, phối hợp dẫn động bốn bánh, phân bổ mô-men xoắn và khí động học chủ động.',
        tag: '02 / CÔNG NGHỆ',
      },
      {
        title: 'SPACEFRAME',
        description: 'Kiến trúc khung nhôm và carbon mang lại độ cứng vững, an toàn và phân bổ trọng lượng vượt trội.',
        tag: '03 / KẾT CẤU',
      },
    ],
  },
  aerodynamics: {
    tag: '02 / NGOẠI THẤT & KHÍ ĐỘNG HỌC',
    headline: 'MỖI BỀ MẶT ĐỀU CÓ MỤC ĐÍCH.',
    story: '',
    image: '/images/exterior-side.jpg',
    hotspots: [
      {
        id: 'front',
        name: 'Phía trước',
        x: 18,
        y: 65,
        title: 'Cánh gió trước tạo lực ép cao',
        description: 'Tối ưu luồng khí vào két làm mát nhiệt độ thấp, đồng thời giảm lực cản ở trục trước.',
      },
      {
        id: 'wing',
        name: 'Cánh gió',
        x: 82,
        y: 45,
        title: 'Cánh gió sau khí động học tích hợp',
        description: 'Biên dạng chủ động thay đổi góc, tăng tới 103% lực ép phía sau mà không giảm tốc độ.',
      },
      {
        id: 'vortex',
        name: 'Bộ tạo xoáy',
        x: 48,
        y: 78,
        title: 'Bộ tạo xoáy gầm xe',
        description: 'Các gờ dưới sàn dẫn luồng khí tốc độ cao thẳng tới bộ khuếch tán carbon cỡ lớn.',
      },
      {
        id: 'castor',
        name: 'Hệ treo',
        x: 32,
        y: 72,
        title: 'Hình học hệ treo khí động học',
        description: 'Tấm lái gió trên càng treo đẩy dòng khí nhiễu từ bánh xe ra xa các cửa hút gió bên.',
      },
      {
        id: 'brake',
        name: 'Làm mát phanh',
        x: 28,
        y: 60,
        title: 'Ống dẫn gió làm mát phanh NACA',
        description: 'Dẫn gió trực tiếp làm mát phanh gốm carbon CCB Plus 410 mm khi chịu nhiệt cao.',
      },
      {
        id: 'bumper',
        name: 'Cản sau khí động học',
        x: 75,
        y: 62,
        title: 'Cửa thoát gió Venturi ở cản sau',
        description: 'Thoát nhiệt khoang động cơ, đồng thời mở rộng luồng khí để giảm áp suất đuôi xe.',
      },
    ],
  },
  soundStudy: {
    tag: '03 / ÂM THANH ĐỘNG CƠ',
    title: '',
    description: 'Trải nghiệm nghe tĩnh. Âm thanh và video chưa được kết nối.',
    image: '/images/sound-engine.jpg',
  },
  interior: {
    tag: '04 / NỘI THẤT & CÔNG NGHỆ',
    headline: 'NGƯỜI LÁI. LÀ TRUNG TÂM.',
    story: '',
    image: '/images/interior-cockpit.jpg',
  },
  gallery: [
    {
      id: 'exterior',
      title: 'NGOẠI THẤT',
      subtitle: 'Khí động học điêu khắc',
      image: '/images/gallery-car.jpg',
      badge: '01 / 05',
    },
    {
      id: 'rear',
      title: 'ĐUÔI XE',
      subtitle: 'Dấu ấn lục giác & ống xả kép',
      image: '/images/rear-view.jpg',
      badge: '02 / 05',
    },
    {
      id: 'cockpit',
      title: 'KHOANG LÁI',
      subtitle: 'Cảm giác như phi công',
      image: '/images/interior-cockpit.jpg',
      badge: '03 / 05',
    },
    {
      id: 'engine',
      title: 'ĐỘNG CƠ',
      subtitle: 'V8 tăng áp kép 10.000 vòng/phút',
      image: '/images/powertrain-engine.jpg',
      badge: '04 / 05',
    },
  ],
  rearImage: '/images/rear-view.jpg',
  specifications: [
    {
      parameter: 'Hệ truyền động',
      value: '',
      unit: '—',
      context: '',
      category: 'engine',
    },
    {
      parameter: 'Tổng công suất',
      value: '',
      unit: 'CV / kW',
      context: 'Công suất kết hợp tối đa',
      category: 'performance',
    },
    {
      parameter: 'Tăng tốc',
      value: '',
      unit: 's',
      context: '0-100 km/h',
      category: 'performance',
    },
    {
      parameter: 'Tốc độ tối đa',
      value: '',
      unit: 'km/h',
      context: 'Theo nhà sản xuất',
      category: 'performance',
    },
    {
      parameter: 'Dung tích',
      value: '',
      unit: 'cm³',
      context: 'V8 4.0 lít tăng áp kép',
      category: 'engine',
    },
    {
      parameter: 'Vòng tua động cơ',
      value: '',
      unit: 'vòng/phút',
      context: 'Theo thông số động cơ',
      category: 'engine',
    },
  ],
  adPersonam: {
    tag: '06 / AD PERSONAM',
    headline: 'DẤU ẤN KHÔNG THỂ NHẦM LẪN CỦA BẠN.',
    description:
      'Khám phá sự kết hợp giữa màu sắc, chất liệu và cá tính riêng. Showroom sẽ cùng bạn trao đổi về lớp hoàn thiện và từng chi tiết cho cấu hình tiếp theo.',
    image: '/images/ad-personam.jpg',
  },
};

export function convertSpeed(kmh: number, toUnit: 'km/h' | 'mph'): number {
  if (toUnit === 'mph') {
    return Math.round(kmh * 0.621371);
  }
  return kmh;
}

export function convertPower(cv: number, toUnit: 'CV' | 'HP' | 'kW'): number {
  if (toUnit === 'kW') {
    return Math.round(cv * 0.735499);
  }
  if (toUnit === 'HP') {
    return Math.round(cv * 0.98632);
  }
  return cv;
}

export function filterSpecsByCategory(specs: ModelSpec[], category: string): ModelSpec[] {
  if (category === 'all') return specs;
  return specs.filter((s) => s.category === category);
}

export function getModelFolder(name: string): string {
  const n = (name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (n.includes('revuelto')) return 'revuelto';
  if (n.includes('temerario')) return 'temerario';
  if (n.includes('urus')) return 'urus';
  if (n.includes('huracan')) return 'huracan';
  return 'revuelto';
}

