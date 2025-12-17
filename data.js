// サンプルデータ
const sampleStudents = [
    {
        id: 'STD001',
        name: '山田 太郎',
        course: 'Webデザイン科',
        graduationDate: '2025-03-15',
        applications: [
            {
                company: '株式会社テクノソリューション',
                date: '2025-04-10',
                position: 'フロントエンドエンジニア',
                source: '求人サイト',
                status: '書類通過',
                documentResult: '通過',
                documentResultDate: '2025-04-20',
                resumeCreated: true,
                workHistoryCreated: true,
                portfolioSubmitted: true,
                hasInterview: true,
                interviewCount: 2,
                firstInterviewResult: '通過',
                finalInterviewResult: '通過',
                hasJobOffer: true,
                jobOfferDate: '2025-05-15',
                employmentType: '正社員'
            },
            {
                company: '株式会社デジタルクリエイト',
                date: '2025-04-05',
                position: 'UI/UXデザイナー',
                source: '学校紹介',
                status: '応募中',
                documentResult: '審査中',
                resumeCreated: true,
                workHistoryCreated: true,
                portfolioSubmitted: true
            }
        ]
    },
    {
        id: 'STD002',
        name: '佐藤 花子',
        course: 'Webデザイン科',
        graduationDate: '2025-03-15',
        applications: [
            {
                company: '株式会社ウェブクリエイト',
                date: '2025-04-12',
                position: 'Webデザイナー',
                source: '企業直接',
                status: '書類不通過',
                documentResult: '不通過',
                documentResultDate: '2025-04-18',
                resumeCreated: true,
                workHistoryCreated: true,
                portfolioSubmitted: false
            }
        ]
    },
    {
        id: 'STD003',
        name: '鈴木 一郎',
        course: 'ITエンジニア科',
        graduationDate: '2025-03-15',
        applications: [
            {
                company: '株式会社システムソリューション',
                date: '2025-04-08',
                position: 'バックエンドエンジニア',
                source: 'ハローワーク',
                status: '書類通過',
                documentResult: '通過',
                documentResultDate: '2025-04-15',
                resumeCreated: true,
                workHistoryCreated: true,
                portfolioSubmitted: true,
                hasInterview: true,
                interviewCount: 1,
                firstInterviewResult: '不通過',
                finalInterviewResult: '不通過',
                hasJobOffer: false
            },
            {
                company: '株式会社テクノロジー',
                date: '2025-04-20',
                position: 'フルスタックエンジニア',
                source: '求人サイト',
                status: '応募中',
                documentResult: '審査中',
                resumeCreated: true,
                workHistoryCreated: true,
                portfolioSubmitted: true
            }
        ]
    }
];

// コース一覧を取得
const courses = [...new Set(sampleStudents.map(student => student.course))];
