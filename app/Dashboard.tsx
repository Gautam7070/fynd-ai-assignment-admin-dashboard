"use client";
import { useEffect, useMemo, useState } from "react";

type Review = {
    rating: number;
    review: string;
    ai_summary: string;
    ai_action: string;
};

export default function Dashboard() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [status, setStatus] = useState("Connecting to brain...");
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState<string>("all");

    const API_BASE = typeof window !== 'undefined' ? `https://fynd-ai-assignment-0y2z.onrender.com/` : '';

    const fetchReviews = async () => {
        try {
            const res = await fetch(`${API_BASE}/admin/reviews`);
            if (!res.ok) throw new Error("Failed to fetch data");
            const data = await res.json();
            setReviews(data);
            setStatus("");
        } catch (err) {
            console.error(err);
            setStatus("Offline");
        }
    };

    useEffect(() => {
        fetchReviews();
        const interval = setInterval(fetchReviews, 5000);
        return () => clearInterval(interval);
    }, []);

    const metrics = useMemo(() => {
        if (reviews.length === 0) return { avg: "0.0", high: 0, low: 0, count: 0 };
        const total = reviews.reduce((acc, r) => acc + r.rating, 0);
        const high = reviews.filter(r => r.rating >= 4).length;
        const low = reviews.filter(r => r.rating <= 2).length;
        return {
            avg: (total / reviews.length).toFixed(1),
            high,
            low,
            count: reviews.length
        };
    }, [reviews]);

    const ratingDistribution = useMemo(() => {
        const dist = [0, 0, 0, 0, 0];
        reviews.forEach(r => dist[r.rating - 1]++);
        return dist;
    }, [reviews]);

    const filteredReviews = useMemo(() => {
        return reviews.filter((r) => {
            const matchesSearch = r.review.toLowerCase().includes(search.toLowerCase()) ||
                r.ai_summary.toLowerCase().includes(search.toLowerCase());
            const matchesRating = ratingFilter === "all" || r.rating === Number(ratingFilter);
            return matchesSearch && matchesRating;
        });
    }, [reviews, search, ratingFilter]);

    return (
        <div style={styles.app}>
            {/* Sidebar - Simplified */}
            <aside style={styles.sidebar}>
                <div style={styles.logo}>
                    <div style={styles.logoIcon}>A</div>
                    <span style={styles.logoText}>Fynd AI</span>
                </div>
                <nav style={styles.nav}>
                    <div style={{ ...styles.navItem, ...styles.navActive }}>📊 Overview</div>
                    {/* Removed Feedback and Settings per user request */}
                </nav>
                <div style={styles.sidebarFooter}>
                    <div style={{ ...styles.statusDot, backgroundColor: status === "Offline" ? "#ef4444" : "#10b981" }}></div>
                    {status || "Syncing"}
                </div>
            </aside>

            {/* Main Content */}
            <main style={styles.main}>
                <header style={styles.header}>
                    <div>
                        <h1 style={styles.title}>Insight Dashboard</h1>
                        <p style={styles.subtitle}>Analyzing real-time customer sentiment</p>
                    </div>
                    <div style={styles.searchWrap}>
                        <input
                            type="text"
                            placeholder="Search reviews or insights..."
                            style={styles.searchInput}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </header>

                {/* Stats Grid */}
                <section style={styles.statsGrid}>
                    <StatCard label="Total Feedback" value={metrics.count} color="#6366f1" icon="📥" />
                    <StatCard label="Avg. Rating" value={metrics.avg} color="#f59e0b" icon="⭐" />
                    <StatCard label="Positive" value={metrics.high} color="#10b981" icon="📈" />
                    <StatCard label="Action Items" value={metrics.low} color="#ef4444" icon="⚠️" />
                </section>

                {/* Analytics Section */}
                <section style={styles.contentGrid}>
                    <div style={styles.mainCard}>
                        <div style={styles.cardHeader}>
                            <h2 style={styles.cardTitle}>Recent Submissions</h2>
                            <select
                                style={styles.filterSelect}
                                value={ratingFilter}
                                onChange={(e) => setRatingFilter(e.target.value)}
                            >
                                <option value="all">All Ratings</option>
                                {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} Stars</option>)}
                            </select>
                        </div>

                        <div style={styles.reviewList}>
                            {filteredReviews.length === 0 ? (
                                <div style={styles.empty}>No matches found.</div>
                            ) : (
                                filteredReviews.map((r, i) => (
                                    <div key={i} style={styles.reviewCard}>
                                        <div style={styles.reviewHeader}>
                                            <div style={{ ...styles.reviewRating, backgroundColor: r.rating >= 4 ? "#dcfce7" : r.rating <= 2 ? "#fee2e2" : "#fef9c3" }}>
                                                {[...Array(r.rating)].map((_, i) => <span key={i}>⭐</span>)}
                                            </div>
                                            <span style={styles.reviewTime}>Review #{reviews.length - i}</span>
                                        </div>
                                        <p style={styles.reviewText}>"{r.review}"</p>
                                        <div style={styles.aiSection}>
                                            <div style={styles.aiLabel}>AI ANALYSIS</div>
                                            <div style={styles.aiContent}>
                                                <div style={styles.aiSummary}><strong>Summary:</strong> {r.ai_summary}</div>
                                                <div style={styles.aiAction}><strong>Strategy:</strong> {r.ai_action}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div style={styles.sideCard}>
                        <h2 style={styles.cardTitle}>Sentiment Spread</h2>
                        <div style={styles.chartContainer}>
                            {ratingDistribution.map((count, i) => (
                                <div key={i} style={styles.chartRow}>
                                    <span style={styles.chartLabel}>{i + 1} Star</span>
                                    <div style={styles.barContainer}>
                                        <div style={{
                                            ...styles.bar,
                                            width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%`,
                                            backgroundColor: i >= 3 ? "#10b981" : i <= 1 ? "#ef4444" : "#f59e0b"
                                        }}></div>
                                    </div>
                                    <span style={styles.chartValue}>{count}</span>
                                </div>
                            ))}
                        </div>
                        <div style={styles.actionPrompt}>
                            <h3>AI Suggestion</h3>
                            <p style={styles.promptText}>
                                {Number(metrics.avg) > 4
                                    ? "Great performance! Focus on rewarding high-loyalty customers."
                                    : "Consider a feedback survey to identify root causes of lower ratings."}
                            </p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

function StatCard({ label, value, color, icon }: any) {
    return (
        <div style={styles.statCard}>
            <div style={{ ...styles.statIcon, backgroundColor: color + '15', color }}>{icon}</div>
            <div style={styles.statDetails}>
                <div style={styles.statLabel}>{label}</div>
                <div style={styles.statValue}>{value}</div>
            </div>
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    app: {
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#f8fafc",
        fontFamily: "'Inter', system-ui, sans-serif",
        color: "#1e293b",
        width: "100%",
    },
    sidebar: {
        width: "260px",
        backgroundColor: "#0f172a",
        color: "#fff",
        padding: "32px 20px",
        display: "flex",
        flexDirection: "column",
        position: "sticky",
        top: 0,
        height: "100vh",
        boxShadow: "4px 0 24px rgba(0,0,0,0.05)",
    },
    logo: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginBottom: "48px",
        padding: "0 12px",
    },
    logoIcon: {
        width: "40px",
        height: "40px",
        backgroundColor: "#6366f1",
        borderRadius: "10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "bold",
        fontSize: "20px",
        boxShadow: "0 4px 12px rgba(99, 102, 241, 0.4)",
    },
    logoText: {
        fontSize: "22px",
        fontWeight: "800",
        letterSpacing: "-0.5px",
    },
    nav: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    navItem: {
        padding: "12px 16px",
        borderRadius: "10px",
        cursor: "pointer",
        transition: "all 0.2s",
        fontSize: "15px",
        fontWeight: "500",
        color: "#94a3b8",
    },
    navActive: {
        backgroundColor: "#334155",
        color: "#fff",
    },
    sidebarFooter: {
        marginTop: "auto",
        padding: "16px",
        backgroundColor: "#1e293b",
        borderRadius: "12px",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        color: "#94a3b8",
    },
    statusDot: {
        width: "8px",
        height: "8px",
        borderRadius: "50%",
    },
    main: {
        flex: 1,
        padding: "40px",
        overflowY: "auto",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "40px",
    },
    title: {
        fontSize: "28px",
        fontWeight: "800",
        margin: 0,
        letterSpacing: "-0.5px",
        color: "#0f172a",
    },
    subtitle: {
        margin: "4px 0 0 0",
        color: "#64748b",
        fontSize: "15px",
    },
    searchWrap: {
        width: "320px",
    },
    searchInput: {
        width: "100%",
        padding: "12px 20px",
        borderRadius: "12px",
        border: "1px solid #e2e8f0",
        backgroundColor: "#fff",
        outline: "none",
        boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
        fontSize: "14px",
        transition: "border-color 0.2s",
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "24px",
        marginBottom: "40px",
    },
    statCard: {
        backgroundColor: "#fff",
        padding: "24px",
        borderRadius: "20px",
        display: "flex",
        alignItems: "center",
        gap: "20px",
        boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)",
        border: "1px solid #f1f5f9",
    },
    statIcon: {
        width: "56px",
        height: "56px",
        borderRadius: "16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
    },
    statDetails: {
        flex: 1,
    },
    statLabel: {
        fontSize: "14px",
        fontWeight: "500",
        color: "#64748b",
        marginBottom: "4px",
    },
    statValue: {
        fontSize: "24px",
        fontWeight: "800",
        color: "#0f172a",
    },
    contentGrid: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr",
        gap: "32px",
    },
    mainCard: {
        backgroundColor: "#fff",
        borderRadius: "24px",
        padding: "32px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        border: "1px solid #f1f5f9",
    },
    sideCard: {
        backgroundColor: "#fff",
        borderRadius: "24px",
        padding: "32px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
        border: "1px solid #f1f5f9",
        height: "fit-content",
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "32px",
    },
    cardTitle: {
        fontSize: "20px",
        fontWeight: "700",
        margin: 0,
    },
    filterSelect: {
        padding: "8px 12px",
        borderRadius: "10px",
        border: "1px solid #e2e8f0",
        fontSize: "14px",
        outline: "none",
        color: "#475569",
    },
    reviewList: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    reviewCard: {
        padding: "24px",
        borderRadius: "16px",
        backgroundColor: "#f8fafc",
        border: "1px solid #edf2f7",
        transition: "transform 0.2s",
    },
    reviewHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "12px",
    },
    reviewRating: {
        padding: "4px 10px",
        borderRadius: "8px",
        fontSize: "13px",
    },
    reviewTime: {
        fontSize: "12px",
        color: "#94a3b8",
        fontWeight: "600",
    },
    reviewText: {
        margin: "0 0 20px 0",
        fontSize: "15px",
        lineHeight: "1.6",
        color: "#334155",
        fontWeight: "500",
    },
    aiSection: {
        borderTop: "1px dashed #cbd5e1",
        paddingTop: "20px",
        display: "flex",
        gap: "20px",
    },
    aiLabel: {
        writingMode: "vertical-lr",
        transform: "rotate(180deg)",
        fontSize: "10px",
        fontWeight: "900",
        color: "#64748b",
        letterSpacing: "1px",
        borderRight: "2px solid #6366f1",
        padding: "0 8px",
    },
    aiContent: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
    },
    aiSummary: {
        fontSize: "14px",
        color: "#475569",
        lineHeight: "1.5",
    },
    aiAction: {
        fontSize: "14px",
        color: "#1e293b",
        fontWeight: "600",
        backgroundColor: "#fff",
        padding: "8px 12px",
        borderRadius: "8px",
        border: "1px solid #e2e8f0",
    },
    chartContainer: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        margin: "32px 0",
    },
    chartRow: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
    },
    chartLabel: {
        width: "50px",
        fontSize: "13px",
        fontWeight: "600",
        color: "#64748b",
    },
    barContainer: {
        flex: 1,
        height: "10px",
        backgroundColor: "#f1f5f9",
        borderRadius: "5px",
        overflow: "hidden",
    },
    bar: {
        height: "100%",
        borderRadius: "5px",
        transition: "width 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
    },
    chartValue: {
        width: "30px",
        fontSize: "13px",
        fontWeight: "700",
        textAlign: "right",
    },
    actionPrompt: {
        backgroundColor: "#eff6ff",
        padding: "24px",
        borderRadius: "16px",
        border: "1px solid #dbeafe",
    },
    promptText: {
        fontSize: "14px",
        lineHeight: "1.5",
        color: "#1e40af",
        margin: "8px 0 0 0",
    },
    empty: {
        textAlign: "center",
        padding: "40px",
        color: "#94a3b8",
        fontSize: "14px",
    }
};
