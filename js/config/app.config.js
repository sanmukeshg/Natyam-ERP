export const AppConfig = Object.freeze({
    // Bumped from 3 to 4 so existing installs re-run onupgradeneeded and
    // pick up any stores or indices they are missing.
    db: {
        name: "NatyamErpUnifiedDB",
        version: 4,
        stores: {
            students: { keyPath: "id", indices: ["branch", "status", "batchId", "admissionNumber"] },
            batches: { keyPath: "id", indices: ["branch", "status", "faculty", "batchCode"] },
            attendance: { keyPath: "id", indices: ["branch", "batchId", "dateStamp", "studentId"] },
            finance: { keyPath: "id", indices: ["branch", "recordType", "status", "studentId", "receiptNumber"] },
            admissions: { keyPath: "id", indices: ["branch", "status"] },
            audit_logs: { keyPath: "id", indices: ["module", "operation", "timestamp"] }
        }
    },
    branchName: "Hyderabad Central Campus",
    courseLevels: ["Prarambhika", "Praveshika", "Madhyama", "Visharada"],
    paymentModes: ["UPI", "Cash", "Bank Transfer", "Cheque", "Card"],
    navigation: [
        { path: "/", label: "Dashboard", icon: "🏠" },
        { path: "/admissions", label: "Admissions", icon: "📥" },
        { path: "/students", label: "Students", icon: "👨‍🎓" },
        { path: "/batches", label: "Batches", icon: "📅" },
        { path: "/attendance", label: "Attendance", icon: "✅" },
        { path: "/fee-structure", label: "Fee structures", icon: "⚙️" },
        { path: "/fee-collection", label: "Collections", icon: "💰" },
        { path: "/finance", label: "General ledger", icon: "📊" }
    ]
});
