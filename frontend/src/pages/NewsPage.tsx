import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
    ArrowRight,
    ArrowUpRight,
    ChevronDown,
    Share2,
    Calendar,
    Tag,
    Check,
    Send,
    Hexagon,
    Compass,
    Shield,
    Sparkles,
} from 'lucide-react'
import { LoadingScreen } from '../components/feedback'

/* -------------------------------------------------------------------------- */
/*  Data Structures & Catalog                                                 */
/* -------------------------------------------------------------------------- */

export interface NewsArticle {
    id: string
    slug: string
    category: 'MODELS' | 'MOTORSPORT' | 'HERITAGE' | 'CORPORATE' | 'DESIGN'
    date: string
    title: string
    subtitle: string
    excerpt: string
    heroImage: string
    cockpitImage?: string
    galleryImages?: string[]
    tags: string[]
    readTime?: string
    content: {
        introLead: string
        sections: {
            heading: string
            paragraphs: string[]
            image?: string
            caption?: string
        }[]
    }
}

const NEWS_ARTICLES: NewsArticle[] = [
    {
        id: '1',
        slug: 'temerario-tettonero-capsule',
        category: 'MODELS',
        date: '24 THÁNG 10, 2024',
        title: 'LAMBORGHINI TEMERARIO "TETTONERO" CAPSULE: CÁ TÍNH TỪ SỰ TƯƠNG PHẢN',
        subtitle: 'Câu chuyện thiết kế hai tâm hồn, nơi bóng tối và sắc màu rực rỡ định nghĩa lại vẻ hiện diện của siêu xe.',
        excerpt: 'Spazio Privato mang đến cách thể hiện hai tông màu mới cho Temerario, tạo nên những đường nét điêu khắc đầy sức căng tương phản.',
        heroImage: '/Images/model-detail/temerario/exterior.webp',
        cockpitImage: '/Images/model-detail/temerario/interior.webp',
        galleryImages: [
            '/Images/model-detail/temerario/exterior.webp',
            '/about-brand/design-stage.jpg',
            '/Images/model-detail/revuelto/exterior.webp',
        ],
        tags: ['TEMERARIO', 'THIẾT KẾ', 'AD PERSONAM'],
        readTime: '4 PHÚT ĐỌC',
        content: {
            introLead:
                'Temerario "Tettonero" Capsule mở ra cuộc đối thoại táo bạo giữa màu sắc và bóng tối. Được phát triển bởi Centro Stile, phiên bản hai tông màu độc quyền này mang lại cho siêu xe thể thao một cá tính thị giác riêng biệt. Phản ánh tinh thần của động cơ V8 tăng áp kép HPEV, phần mui màu đen làm nổi bật tỉ lệ điêu khắc và sức căng trong từng đường nét.',
            sections: [
                {
                    heading: 'NĂM MÀU SẮC. MỘT THÁI ĐỘ RÕ RÀNG.',
                    paragraphs: [
                        'Bảng màu gồm Giallo Inti, Arancio Xanto, Blu Eleos, Verde Scandal và Viola Pasifae. Mỗi màu kết hợp với phần mui sơn Nero Noctis đặc biệt, tạo nên sự tương phản ấn tượng với các bề mặt phía trên màu đen. Tỉ lệ khí động học của Temerario được định hình bởi một tầm nhìn thiết kế sắc sảo và nhất quán.',
                        'Mỗi đường nét không chỉ để tạo vẻ đẹp ấn tượng, mà còn tối ưu luồng khí đi thẳng vào hai bộ tăng áp, đồng thời tạo lực ép tối ưu trên cả hai trục.',
                    ],
                },
                {
                    heading: 'MÀU SẮC VÀ BÓNG TỐI LÀ HAI MẶT CỦA CÙNG MỘT CÁ TÍNH.',
                    paragraphs: [
                        'Tương phản không chỉ là chi tiết trang trí mà là một triết lý kiến trúc. Bằng cách hạ thấp thị giác phần khoang lái, Tettonero mang lại cho chiếc xe dáng vẻ của kẻ săn mồi, luôn sẵn sàng lao về phía trước ngay cả khi đang đứng yên.',
                    ],
                },
                {
                    heading: 'SỰ TƯƠNG PHẢN TIẾP NỐI BÊN TRONG.',
                    paragraphs: [
                        'Khoang lái tiếp tục cuộc đối thoại qua tay nghề chế tác tinh xảo. Da Nero Ade tối màu kết hợp cùng Alcantara Grigio Octans, trong khi đường chỉ khâu được may đồng điệu với màu sơn ngoại thất. Viền tương phản và hoa văn thêu riêng hoàn thiện không gian khoang lái.',
                    ],
                    image: '/Images/model-detail/temerario/interior.webp',
                    caption: 'KHOANG LÁI CÔNG NGHỆ CAO VỚI LỚP HOÀN THIỆN HAI MÀU ĐỘC QUYỀN',
                },
                {
                    heading: 'NĂNG LƯỢNG BÊN TRONG.',
                    paragraphs: [
                        'Bên dưới lớp vỏ thẩm mỹ mới là hệ truyền động điện hóa hiệu năng cao của Automobili Lamborghini: động cơ V8 4.0 lít tăng áp kép kết hợp ba mô-tơ điện. Tổng công suất tối đa đạt 920 CV, động cơ có thể đạt vòng tua ấn tượng 10.000 vòng/phút.',
                        'Phiên bản capsule này bổ sung một góc nhìn thiết kế mới cho nền tảng cảm xúc đó. Temerario là biểu tượng của bản sắc trên mọi cung đường: không gian cho sự tương phản, cá tính và kết nối sâu sắc giữa người lái với cỗ máy được chế tác riêng.',
                    ],
                },
            ],
        },
    },
    {
        id: '2',
        slug: 'super-trofeo-stories-chloe-chambers',
        category: 'MOTORSPORT',
        date: '8 THÁNG 11, 2024',
        title: 'CÂU CHUYỆN SUPER TROFEO: CHLOE CHAMBERS VÀ IAN PORTER',
        subtitle: 'Hai góc nhìn từ thế giới giải đua Super Trofeo.',
        excerpt: 'Hai góc nhìn từ thế giới Super Trofeo. Sự chính xác, dữ liệu đo đạc và hành trình không ngừng chinh phục thời gian vòng đua.',
        heroImage: '/about-brand/closing-campaign.jpg',
        tags: ['ĐUA XE', 'SUPER TROFEO', 'SQUADRA CORSE'],
        readTime: '3 PHÚT ĐỌC',
        content: {
            introLead:
                'Trên các trường đua khắp thế giới, Lamborghini Super Trofeo đưa những chiếc Huracán Super Trofeo EVO2 giống hệt nhau vào cuộc đua bánh kề bánh. Hai tay đua Chloe Chambers và Ian Porter chia sẻ về những gì cần có để làm chủ cân bằng khí động học và dữ liệu đo đạc ở tốc độ cao.',
            sections: [
                {
                    heading: 'CHÍNH XÁC ĐẾN GIỚI HẠN.',
                    paragraphs: [
                        'Từng mili giây đều có giá trị. Ở Super Trofeo, chiến thắng đến từ sự ổn định bền bỉ và hiểu rõ độ mòn lốp ảnh hưởng thế nào đến độ ổn định khi vào cua tốc độ cao.',
                    ],
                },
            ],
        },
    },
    {
        id: '3',
        slug: 'accademia-lamborghini-unveils-mach-iii',
        category: 'CORPORATE',
        date: '5 THÁNG 11, 2024',
        title: 'ACCADEMIA LAMBORGHINI RA MẮT MACH III: KHÓA HỌC ĐẦU TIÊN SAU VÔ-LĂNG XE ĐUA',
        subtitle: 'Chương mới để trải nghiệm ngôn ngữ của trường đua.',
        excerpt: 'Chương mới để trải nghiệm ngôn ngữ của trường đua. Huấn luyện chuyên nghiệp gặp gỡ cỗ máy vô địch.',
        heroImage: '/about-brand/innovation.jpg',
        tags: ['ACCADEMIA', 'TRẢI NGHIỆM', 'CORSA'],
        readTime: '5 PHÚT ĐỌC',
        content: {
            introLead:
                'Accademia Lamborghini công bố Mach III, chương trình đường đua chuyên sâu kết nối niềm đam mê của người chơi nghiệp dư với dữ liệu đo đạc và huấn luyện chuyên nghiệp của giải đua GT3.',
            sections: [
                {
                    heading: 'SINH RA TỪ ĐƯỜNG THỬ.',
                    paragraphs: [
                        'Học viên làm chủ góc trượt, điều tiết ngưỡng phanh và chuyển dịch trọng lượng dưới sự hướng dẫn trực tiếp của các nhà vô địch Lamborghini Squadra Corse.',
                    ],
                },
            ],
        },
    },
    {
        id: '4',
        slug: '1976-the-year-of-the-open',
        category: 'HERITAGE',
        date: '1 THÁNG 11, 2024',
        title: '1976: NĂM CỦA NHỮNG CHIẾC XE MUI TRẦN',
        subtitle: 'Nhìn lại một thời khắc của tự do dưới bầu trời rộng mở.',
        excerpt: 'Nhìn lại một thời khắc của tự do dưới bầu trời rộng mở. Những chiếc roadster mui trần đầu tiên đã định hình tinh thần thương hiệu.',
        heroImage: '/about-brand/heritage.jpg',
        tags: ['DI SẢN', 'LỊCH SỬ', 'MIURA'],
        readTime: '4 PHÚT ĐỌC',
        content: {
            introLead:
                'Năm 1976, trải nghiệm lái xe mui trần tại Sant’Agata Bolognese được định nghĩa lại qua những mẫu thử nghiệm kết hợp sự thanh lịch Grand Touring với kiến trúc động cơ đặt giữa.',
            sections: [
                {
                    heading: 'TỰ DO TRONG HÌNH KHỐI.',
                    paragraphs: [
                        'Không còn mui cố định, các kỹ sư phải tính toán lại độ cứng xoắn của khung gầm, tạo ra kết cấu ống nhẹ truyền cảm hứng cho nhiều thế hệ sau.',
                    ],
                },
            ],
        },
    },
    {
        id: '5',
        slug: 'monza-world-finals-celebration',
        category: 'MOTORSPORT',
        date: '20 THÁNG 10, 2024',
        title: 'LAMBORGHINI WORLD FINALS: MONZA TÔN VINH QUÁ KHỨ VÀ TƯƠNG LAI TRƯỚC 35.000 KHÁN GIẢ',
        subtitle: 'Quá khứ và tương lai hội ngộ tại Monza trong vòng chung kết thế giới.',
        excerpt: 'Quá khứ và tương lai hội ngộ tại Monza trong vòng chung kết thế giới, nơi các huyền thoại lịch sử và tương lai đua xe hybrid cùng xuất hiện.',
        heroImage: '/about-brand/concept-story.jpg',
        tags: ['WORLD FINALS', 'MONZA', 'SQUADRA CORSE'],
        readTime: '4 PHÚT ĐỌC',
        content: {
            introLead:
                'Autodromo Nazionale Monza vang dội tiếng gầm của động cơ V10 hút khí tự nhiên và V8 hybrid khi hơn 35.000 người hâm mộ tề tựu cho cao trào của mùa giải.',
            sections: [
                {
                    heading: 'THÁNH ĐƯỜNG TỐC ĐỘ.',
                    paragraphs: [
                        'Những đoạn đường thẳng dài và khúc cua nghiêng lịch sử của Monza là phông nền hoàn hảo để vinh danh các nhà vô địch thế giới Super Trofeo 2024.',
                    ],
                },
            ],
        },
    },
    {
        id: '6',
        slug: 'lamborghini-400-gt-60-years-evolution',
        category: 'HERITAGE',
        date: '15 THÁNG 10, 2024',
        title: 'LAMBORGHINI 400 GT: 60 NĂM PHÁT TRIỂN CỦA DÒNG XE GRAND TOURING',
        subtitle: 'Sáu thập kỷ của một ý tưởng grand touring bền bỉ.',
        excerpt: 'Sáu thập kỷ của một ý tưởng grand touring bền bỉ, từ khát vọng ban đầu của Ferruccio đến những chiếc HPEV ngày nay.',
        heroImage: '/about-brand/hero-campaign.jpg',
        tags: ['DI SẢN', '400 GT', 'CỔ ĐIỂN'],
        readTime: '6 PHÚT ĐỌC',
        content: {
            introLead:
                'Sáu mươi năm trước, Lamborghini 400 GT khẳng định thương hiệu là nhà sản xuất hàng đầu những mẫu grand tourer 2+2 sang trọng, tốc độ cao, trang bị động cơ V12 bốn trục cam huyền thoại của Bizzarrini.',
            sections: [
                {
                    heading: 'TUYÊN NGÔN NỀN TẢNG.',
                    paragraphs: [
                        'Êm ái, yên tĩnh khi chạy đường dài nhưng bứt tốc mạnh mẽ khi cần, 400 GT đã đặt nền móng cho DNA vẫn còn sống mãi trong Urus SE và Revuelto ngày nay.',
                    ],
                },
            ],
        },
    },
]

/** Nhãn tiếng Việt cho danh mục; giá trị category vẫn giữ làm khóa lọc */
const CATEGORY_LABELS: Record<string, string> = {
    ALL: 'TẤT CẢ TIN',
    MODELS: 'MẪU XE',
    CORPORATE: 'DOANH NGHIỆP',
    MOTORSPORT: 'ĐUA XE',
    'BRAND EXTENSION': 'MỞ RỘNG THƯƠNG HIỆU',
    HERITAGE: 'DI SẢN',
    DESIGN: 'THIẾT KẾ',
}

const STORY_CATEGORIES = [
    { title: 'MODELS', desc: 'Khám phá biểu tượng hiệu năng mới nhất.', icon: Compass },
    { title: 'CORPORATE', desc: 'Con người, sự phát triển và góc nhìn doanh nghiệp.', icon: Shield },
    { title: 'MOTORSPORT', desc: 'Câu chuyện từ trường đua và các giải vô địch.', icon: Hexagon },
    { title: 'BRAND EXTENSION', desc: 'Thế giới rộng lớn của những ý tưởng phi thường.', icon: Sparkles },
    { title: 'HERITAGE', desc: 'Những cột mốc tiếp tục truyền cảm hứng.', icon: Calendar },
    { title: 'DESIGN', desc: 'Tư duy đằng sau hình khối xe hơi.', icon: Tag },
]

/* -------------------------------------------------------------------------- */
/*  3D Tilt Article Card Component                                            */
/* -------------------------------------------------------------------------- */

interface ArticleTiltCardProps {
    article: NewsArticle
    onSelect: (article: NewsArticle) => void
}

const ArticleTiltCard: React.FC<ArticleTiltCardProps> = ({ article, onSelect }) => {
    const cardRef = useRef<HTMLDivElement>(null)
    const [rotateX, setRotateX] = useState(0)
    const [rotateY, setRotateY] = useState(0)
    const [isHovered, setIsHovered] = useState(false)

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return
        const rect = cardRef.current.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top

        const centerX = rect.width / 2
        const centerY = rect.height / 2

        const rotX = ((y - centerY) / centerY) * -6
        const rotY = ((x - centerX) / centerX) * 6

        setRotateX(rotX)
        setRotateY(rotY)
    }

    return (
        <article
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => {
                setIsHovered(false)
                setRotateX(0)
                setRotateY(0)
            }}
            onClick={() => onSelect(article)}
            style={{ perspective: '1000px' }}
            className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-lambo-dark-light transition-all duration-300 hover:border-lambo-primary/50 hover:shadow-2xl hover:shadow-lambo-primary/10 cursor-pointer"
        >
            <div
                style={{
                    transform: isHovered
                        ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.015, 1.015, 1.015)`
                        : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                    transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out',
                }}
                className="flex flex-col h-full justify-between"
            >
                {/* Image Banner */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-lambo-bold-black">
                    <img
                        src={article.heroImage}
                        alt={article.title}
                        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-lambo-dark-light via-transparent to-black/30" />
                </div>

                {/* Card Content */}
                <div className="p-6 md:p-7 flex flex-col justify-between flex-1">
                    <div>
                        <div className="text-[10px] md:text-[11px] font-mono font-bold tracking-[0.18em] text-neutral-400 uppercase mb-2">
                            {article.date} · {CATEGORY_LABELS[article.category] ?? article.category}
                        </div>

                        <h3 className="text-xl md:text-2xl font-bold uppercase tracking-[0.04em] text-white group-hover:text-lambo-primary transition-colors line-clamp-2 leading-tight font-barlow">
                            {article.title}
                        </h3>

                        <p className="mt-2.5 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                            {article.excerpt}
                        </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                        <button
                            type="button"
                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lambo-primary group-hover:text-lambo-hover transition-colors cursor-pointer font-barlow"
                        >
                            <span>ĐỌC BÀI VIẾT</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </button>

                        <span className="text-[10px] font-mono text-neutral-500">
                            {article.readTime || '3 MIN'}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    )
}

/* -------------------------------------------------------------------------- */
/*  Main News Page Component                                                  */
/* -------------------------------------------------------------------------- */

export default function NewsPage() {
    const { slug } = useParams<{ slug?: string }>()
    const navigate = useNavigate()

    const [isLoading, setIsLoading] = useState(true)
    const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null)
    const [activeFilter, setActiveFilter] = useState<'ALL' | 'MODELS' | 'MOTORSPORT'>('ALL')
    const [newsletterEmail, setNewsletterEmail] = useState('')
    const [newsletterSuccess, setNewsletterSuccess] = useState(false)
    const [copiedShare, setCopiedShare] = useState(false)

    // Initial load: 600ms LoadingScreen
    useEffect(() => {
        const timer = setTimeout(() => {
            setIsLoading(false)
        }, 600)
        return () => clearTimeout(timer)
    }, [])

    // Sync URL slug to selected article
    useEffect(() => {
        if (slug) {
            const found = NEWS_ARTICLES.find((a) => a.slug === slug)
            if (found) {
                setSelectedArticle(found)
                window.scrollTo({ top: 0, behavior: 'smooth' })
            }
        } else {
            setSelectedArticle(null)
        }
    }, [slug])

    const handleSelectArticle = (article: NewsArticle) => {
        setIsLoading(true)
        setTimeout(() => {
            setSelectedArticle(article)
            setIsLoading(false)
            navigate(`/news/${article.slug}`)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }, 450)
    }

    const handleBackToNewsroom = () => {
        setIsLoading(true)
        setTimeout(() => {
            setSelectedArticle(null)
            setIsLoading(false)
            navigate('/news')
            window.scrollTo({ top: 0, behavior: 'smooth' })
        }, 450)
    }

    const handleFilterChange = (filter: 'ALL' | 'MODELS' | 'MOTORSPORT') => {
        setActiveFilter(filter)
    }

    const handleSubscribe = (e: React.FormEvent) => {
        e.preventDefault()
        if (newsletterEmail.trim()) {
            setNewsletterSuccess(true)
            setTimeout(() => {
                setNewsletterSuccess(false)
                setNewsletterEmail('')
            }, 3000)
        }
    }

    const handleCopyShare = () => {
        navigator.clipboard.writeText(window.location.href)
        setCopiedShare(true)
        setTimeout(() => setCopiedShare(false), 2000)
    }

    // Filter articles
    const filteredArticles = NEWS_ARTICLES.filter((article) => {
        if (activeFilter === 'ALL') return true
        return article.category === activeFilter
    })

    const heroArticle = NEWS_ARTICLES[0]

    if (isLoading) {
        return <LoadingScreen />
    }

    /* ---------------------------------------------------------------------- */
    /*  VIEW 1: ARTICLE DETAIL VIEW                                           */
    /* ---------------------------------------------------------------------- */
    if (selectedArticle) {
        const related = NEWS_ARTICLES.filter((a) => a.id !== selectedArticle.id).slice(0, 3)

        return (
            <div className="min-h-screen bg-lambo-bold-black text-[#e5e5e5] select-none font-sans">
                <main className="max-w-[1240px] mx-auto px-5 sm:px-8 py-8 md:py-12 animate-fade-in">
                    {/* Article Header */}
                    <div className="max-w-4xl mb-8">
                        <div className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-lambo-primary mb-3">
                            TIN TỨC | {selectedArticle.date}
                        </div>

                        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-[0.04em] text-white leading-[1.05] font-barlow">
                            {selectedArticle.title}
                        </h1>

                        {/* Tags & Action Buttons */}
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                            <div className="flex items-center gap-2">
                                {selectedArticle.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="px-3 py-1 bg-white/5 border border-white/15 text-[10px] font-mono uppercase tracking-wider text-neutral-300"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={handleCopyShare}
                                    className="flex items-center gap-1.5 px-4 py-2 border border-white/20 hover:border-lambo-primary hover:text-lambo-primary text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer font-barlow"
                                >
                                    {copiedShare ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                                            <span>ĐÃ SAO CHÉP LIÊN KẾT</span>
                                        </>
                                    ) : (
                                        <>
                                            <Share2 className="w-3.5 h-3.5" />
                                            <span>CHIA SẺ BÀI VIẾT</span>
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={handleBackToNewsroom}
                                    className="flex items-center gap-1.5 px-4 py-2 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer font-barlow"
                                >
                                    <span>CHỦ ĐỀ KHÁC</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Cinematic Hero Image */}
                    <div className="relative aspect-16/9 w-full overflow-hidden bg-lambo-bold-black mb-4 border border-white/10">
                        <img
                            src={selectedArticle.heroImage}
                            alt={selectedArticle.title}
                            className="w-full h-full object-cover object-center"
                        />
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500 uppercase tracking-widest mb-12 text-center md:text-left">
                        TEMERARIO TETTONERO CAPSULE: NGHIÊN CỨU THIẾT KẾ VỚI MUI TƯƠNG PHẢN
                    </div>

                    {/* Article Content Layout */}
                    <div className="max-w-3xl mx-auto space-y-10">
                        {/* Intro Lead */}
                        <p className="text-base sm:text-lg text-neutral-300 font-light leading-relaxed">
                            {selectedArticle.content.introLead}
                        </p>

                        {/* Iterated Sections */}
                        {selectedArticle.content.sections.map((sec, idx) => (
                            <div key={idx} className="space-y-4 pt-4">
                                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.06em] text-lambo-primary font-barlow">
                                    {sec.heading}
                                </h2>

                                {sec.paragraphs.map((para, pIdx) => (
                                    <p
                                        key={pIdx}
                                        className="text-sm sm:text-base text-neutral-400 leading-relaxed font-light"
                                    >
                                        {para}
                                    </p>
                                ))}

                                {sec.image && (
                                    <div className="my-8 space-y-2">
                                        <div className="aspect-16/9 overflow-hidden border border-white/10 bg-lambo-bold-black">
                                            <img
                                                src={sec.image}
                                                alt={sec.caption || 'Chi tiết khoang lái'}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        {sec.caption && (
                                            <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider text-center">
                                                {sec.caption}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Action CTA: Explore Model */}
                        <div className="pt-6 pb-10 border-t border-b border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <span className="block text-xs font-bold uppercase tracking-wider text-white font-barlow">
                                    SẴN SÀNG TRẢI NGHIỆM CUỘC CÁCH MẠNG?
                                </span>
                                <span className="block text-xs text-neutral-400 mt-1">
                                    Cấu hình chiếc xe mơ ước của bạn trong không gian 3D hoặc liên hệ showroom chính hãng.
                                </span>
                            </div>

                            <Link
                                to="/models/2"
                                className="px-6 py-3 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black text-xs font-black uppercase tracking-[0.16em] flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.98] font-barlow"
                            >
                                <span>KHÁM PHÁ / TEMERARIO</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* 3-Column Image Gallery */}
                        {selectedArticle.galleryImages && (
                            <div className="space-y-4 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {selectedArticle.galleryImages.map((img, i) => (
                                        <div
                                            key={i}
                                            className="aspect-4/3 overflow-hidden border border-white/10 bg-lambo-bold-black"
                                        >
                                            <img
                                                src={img}
                                                alt={`Ảnh ${i}`}
                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-center pt-2">
                                    <button
                                        type="button"
                                        onClick={handleCopyShare}
                                        className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-400 hover:text-white transition-colors cursor-pointer font-barlow"
                                    >
                                        <span>CHIA SẺ BÀI VIẾT NÀY</span>
                                        <ChevronDown className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Related Stories Section */}
                    <div className="mt-20 pt-10 border-t border-white/10">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.06em] text-white font-barlow">
                                BÀI VIẾT LIÊN QUAN.
                            </h2>

                            <button
                                type="button"
                                onClick={handleBackToNewsroom}
                                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-lambo-primary hover:text-lambo-hover transition-colors cursor-pointer font-barlow"
                            >
                                <span>VỀ TRANG TIN TỨC</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {related.map((item) => (
                                <ArticleTiltCard
                                    key={item.id}
                                    article={item}
                                    onSelect={handleSelectArticle}
                                />
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        )
    }

    /* ---------------------------------------------------------------------- */
    /*  VIEW 2: NEWSROOM OVERVIEW VIEW                                        */
    /* ---------------------------------------------------------------------- */
    return (
        <div className="min-h-screen bg-lambo-bold-black text-[#e5e5e5] select-none font-sans">
            <main className="max-w-[1320px] mx-auto px-5 sm:px-8 py-10 md:py-14 animate-fade-in">
                <div className="mb-10">
                    <span className="text-xs font-bold uppercase tracking-[0.24em] text-lambo-primary block mb-2 font-barlow">
                        TIN TỨC
                    </span>
                    <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-[0.04em] text-lambo-primary leading-none font-barlow">
                        NHỮNG CÂU CHUYỆN VƯỢT GIỚI HẠN.
                    </h1>
                    <p className="mt-4 text-sm md:text-base text-neutral-400 max-w-2xl font-light leading-relaxed">
                        Tin mới nhất về mẫu xe, thiết kế, di sản và đua xe. Khám phá những ý tưởng và con người đang viết tiếp câu chuyện.
                    </p>
                </div>

                {/* 2. Featured Hero Story Card */}
                <div
                    onClick={() => handleSelectArticle(heroArticle)}
                    className="group relative w-full aspect-21/9 min-h-[360px] md:min-h-[460px] overflow-hidden border border-white/15 bg-lambo-bold-black mb-16 cursor-pointer"
                >
                    <img
                        src={heroArticle.heroImage}
                        alt={heroArticle.title}
                        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

                    {/* Floating Info on Hero */}
                    <div className="absolute inset-0 p-6 md:p-12 flex flex-col justify-end max-w-2xl">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-lambo-primary mb-2">
                            BÀI NỔI BẬT · {CATEGORY_LABELS[heroArticle.category] ?? heroArticle.category}
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-[0.04em] text-white leading-tight mb-4 group-hover:text-lambo-hover transition-colors font-barlow">
                            {heroArticle.title}
                        </h2>

                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                className="px-6 py-3 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black text-xs font-black uppercase tracking-[0.16em] flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.98] font-barlow"
                            >
                                <span>ĐỌC TOÀN BỘ BÀI VIẾT</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <span className="text-[11px] font-mono text-neutral-400 hidden sm:inline">
                                01 / 03 · CUỘN ĐỂ KHÁM PHÁ
                            </span>
                        </div>
                    </div>
                </div>

                {/* 3. IN FOCUS Section (Filter Tabs & 6-Article Grid) */}
                <section className="mb-20">
                    <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pb-4 border-b border-white/10 mb-8">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400 block mb-1">
                                TIN MỚI NHẤT / BẢN TIN BIÊN TẬP
                            </span>
                            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.06em] text-white font-barlow">
                                TIÊU ĐIỂM.
                            </h2>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex items-center gap-1 bg-lambo-dark-light p-1 border border-white/10">
                            {(['ALL', 'MODELS', 'MOTORSPORT'] as const).map((tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => handleFilterChange(tab)}
                                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer font-barlow ${
                                        activeFilter === tab
                                            ? 'bg-lambo-primary text-lambo-bold-black active:bg-lambo-pressed'
                                            : 'text-neutral-400 hover:text-white'
                                    }`}
                                >
                                    {CATEGORY_LABELS[tab] ?? tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* 6-Card Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {filteredArticles.map((article) => (
                            <ArticleTiltCard
                                key={article.id}
                                article={article}
                                onSelect={handleSelectArticle}
                            />
                        ))}
                    </div>

                    {/* Pagination Bar */}
                    <div className="mt-12 pt-6 border-t border-white/10 flex items-center justify-between">
                        <button
                            type="button"
                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-lambo-primary hover:text-lambo-hover transition-colors cursor-pointer font-barlow"
                        >
                            <span>XEM THÊM</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-1 font-mono text-xs">
                            <span className="px-3 py-1.5 bg-lambo-primary text-lambo-bold-black font-bold">1</span>
                            <span className="px-3 py-1.5 text-neutral-400 hover:text-white cursor-pointer">2</span>
                            <span className="px-3 py-1.5 text-neutral-400 hover:text-white cursor-pointer">3</span>
                            <span className="px-2 py-1.5 text-neutral-500">&gt;</span>
                        </div>
                    </div>
                </section>

                {/* 4. EVERY SIDE OF THE STORY (6 Categories) */}
                <section className="mb-20">
                    <div className="mb-8 pb-3 border-b border-lambo-primary/30">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400 block mb-1">
                            KHÁM PHÁ TỪ MỌI GÓC NHÌN
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-[0.06em] text-white font-barlow">
                            MỌI KHÍA CẠNH CỦA CÂU CHUYỆN.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {STORY_CATEGORIES.map((cat) => {
                            const IconComponent = cat.icon
                            return (
                                <div
                                    key={cat.title}
                                    className="group p-6 bg-lambo-dark-light border border-white/10 hover:border-lambo-primary/40 transition-all flex flex-col justify-between min-h-[170px]"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <IconComponent className="w-5 h-5 text-lambo-primary group-hover:scale-110 transition-transform" />
                                            <ArrowUpRight className="w-4 h-4 text-neutral-600 group-hover:text-lambo-primary transition-colors" />
                                        </div>
                                        <h3 className="text-lg font-bold uppercase tracking-wider text-white group-hover:text-lambo-hover transition-colors font-barlow">
                                            {CATEGORY_LABELS[cat.title] ?? cat.title}
                                        </h3>
                                        <p className="mt-1.5 text-xs text-neutral-400 line-clamp-2">
                                            {cat.desc}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setActiveFilter('ALL')
                                            window.scrollTo({ top: 600, behavior: 'smooth' })
                                        }}
                                        className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400 group-hover:text-lambo-hover transition-colors flex items-center gap-1 text-left cursor-pointer font-barlow"
                                    >
                                        <span>KHÁM PHÁ DANH MỤC</span>
                                        <ArrowRight className="w-3 h-3" />
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* 5. NEWSLETTER Section */}
                <section className="p-8 sm:p-12 bg-lambo-dark-light border border-white/15">
                    <div className="max-w-2xl">
                        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-lambo-primary block mb-2">
                            BẢN TIN
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-[0.06em] text-white mb-2 font-barlow">
                            CHƯƠNG TIẾP THEO. GỬI THẲNG ĐẾN BẠN.
                        </h2>
                        <p className="text-xs sm:text-sm text-neutral-400 mb-6 font-light">
                            Cập nhật tin mẫu xe, câu chuyện thiết kế và trải nghiệm mới nhất qua bản tin bên dưới.
                        </p>

                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                required
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                                placeholder="Nhập địa chỉ email của bạn"
                                className="flex-1 h-12 bg-lambo-bold-black border border-neutral-700 px-4 text-xs font-medium text-white placeholder-neutral-500 focus:outline-none focus:border-lambo-primary transition-colors"
                            />
                            <button
                                type="submit"
                                className="h-12 px-8 bg-lambo-primary hover:bg-lambo-hover active:bg-lambo-pressed text-lambo-bold-black text-xs font-black uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 active:scale-[0.98] font-barlow"
                            >
                                {newsletterSuccess ? (
                                    <>
                                        <Check className="w-4 h-4" />
                                        <span>ĐÃ ĐĂNG KÝ</span>
                                    </>
                                ) : (
                                    <>
                                        <span>ĐĂNG KÝ</span>
                                        <Send className="w-3.5 h-3.5" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </section>
            </main>
        </div>
    )
}
