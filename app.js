const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const searchInput = document.getElementById("searchInput");
const searchStatus = document.getElementById("searchStatus");

const THEME_KEY = "nova-theme";
const SIDEBAR_KEY = "nova-sidebar";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

const storage = {
    get(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            /* Almacenamiento bloqueado: la preferencia dura solo esta visita. */
        }
    },
};

let charts = [];

const normalize = (value) =>
    String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

function updateChartTheme() {
    if (typeof Chart === "undefined" || charts.length === 0) {
        return;
    }

    const light = root.classList.contains("light-mode");
    const textColor = light ? "#475569" : "#94a3b8";
    const gridColor = light ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.08)";

    Chart.defaults.color = textColor;
    Chart.defaults.borderColor = gridColor;

    charts.forEach((chart) => {
        if (chart.options.plugins && chart.options.plugins.legend) {
            chart.options.plugins.legend.labels = {
                ...(chart.options.plugins.legend.labels || {}),
                color: textColor,
            };
        }

        if (chart.options.scales) {
            Object.values(chart.options.scales).forEach((scale) => {
                scale.ticks = { ...(scale.ticks || {}), color: textColor };
                scale.grid = { ...(scale.grid || {}), color: gridColor };
            });
        }

        chart.update("none");
    });
}

function applyTheme(theme, { persist = true } = {}) {
    const light = theme === "light";

    root.classList.toggle("light-mode", light);
    themeToggle.setAttribute("aria-pressed", String(light));
    themeToggle.setAttribute(
        "aria-label",
        light ? "Switch to dark mode" : "Switch to light mode",
    );

    if (themeLabel) {
        themeLabel.textContent = light ? "🌙 Dark Mode" : "☀️ Light Mode";
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
        themeColor.setAttribute("content", light ? "#f1f5f9" : "#0f172a");
    }

    if (persist) {
        storage.set(THEME_KEY, theme);
    }

    updateChartTheme();
}

applyTheme(storage.get(THEME_KEY) === "light" ? "light" : "dark", {
    persist: false,
});

themeToggle.addEventListener("click", () => {
    applyTheme(root.classList.contains("light-mode") ? "dark" : "light");
});

function setSidebarCollapsed(collapsed, { persist = true } = {}) {
    sidebar.classList.toggle("collapsed", collapsed);
    menuToggle.setAttribute("aria-expanded", String(!collapsed));

    if (persist) {
        storage.set(SIDEBAR_KEY, collapsed ? "collapsed" : "expanded");
    }
}

setSidebarCollapsed(storage.get(SIDEBAR_KEY) === "collapsed", { persist: false });

menuToggle.addEventListener("click", () => {
    setSidebarCollapsed(!sidebar.classList.contains("collapsed"));
});

document.querySelectorAll("[data-scroll]").forEach((button) => {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.scroll);
        if (!target) {
            return;
        }

        target.scrollIntoView({
            behavior: REDUCED_MOTION.matches ? "auto" : "smooth",
            block: "start",
        });

        document.querySelectorAll(".nav-item").forEach((item) => {
            item.classList.toggle("active", item === button);
        });
    });
});

const searchableItems = [
    ...document.querySelectorAll("tbody tr"),
    ...document.querySelectorAll(".activity-card li"),
    ...document.querySelectorAll(".notification-item"),
].map((element) => ({
    element,
    text: normalize(element.textContent),
}));

function filterDashboard() {
    const query = normalize(searchInput.value.trim());
    let visible = 0;

    searchableItems.forEach(({ element, text }) => {
        const matches = !query || text.includes(query);
        element.classList.toggle("is-hidden", !matches);
        if (matches) {
            visible += 1;
        }
    });

    if (!query) {
        searchStatus.textContent = "";
    } else if (visible === 0) {
        searchStatus.textContent = `No results for “${searchInput.value.trim()}”`;
    } else {
        searchStatus.textContent = `${visible} result${visible === 1 ? "" : "s"}`;
    }
}

searchInput.addEventListener("input", filterDashboard);

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        searchInput.value = "";
        filterDashboard();
    }
});

const formatNumber = (value, { prefix = "", suffix = "", decimals = 0 }) =>
    `${prefix}${value.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    })}${suffix}`;

function animateCounter(element, duration = 1200) {
    const end = Number(element.dataset.count);
    if (!Number.isFinite(end)) {
        return;
    }

    const options = {
        prefix: element.dataset.prefix || "",
        suffix: element.dataset.suffix || "",
        decimals: Number(element.dataset.decimals || 0),
    };

    if (REDUCED_MOTION.matches) {
        element.textContent = formatNumber(end, options);
        return;
    }

    const start = performance.now();
    element.textContent = formatNumber(0, options);

    // Si la pestaña esta en segundo plano, el navegador puede pausar
    // requestAnimationFrame. Este respaldo deja el valor final igual.
    const fallback = setTimeout(() => {
        element.textContent = formatNumber(end, options);
    }, duration + 150);

    const frame = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = formatNumber(end * eased, options);

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            clearTimeout(fallback);
            element.textContent = formatNumber(end, options);
        }
    };

    requestAnimationFrame(frame);
}

document.querySelectorAll("[data-count]").forEach((element) => {
    animateCounter(element);
});

function showChartFallback() {
    document.querySelectorAll(".chart-body").forEach((body) => {
        body.innerHTML =
            '<p class="chart-fallback">Charts could not load. Check your connection and reload.</p>';
    });
}

function initCharts() {
    if (typeof Chart === "undefined") {
        showChartFallback();
        return;
    }

    const animation = REDUCED_MOTION.matches ? false : { duration: 800 };

    const salesChart = new Chart(document.getElementById("salesChart"), {
        type: "line",
        data: {
            labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            datasets: [
                {
                    label: "Sales",
                    data: [1200, 1900, 3000, 2500, 4200, 5100],
                    borderColor: "#3b82f6",
                    backgroundColor: "rgba(59, 130, 246, 0.15)",
                    pointBackgroundColor: "#3b82f6",
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation,
        },
    });

    const deviceChart = new Chart(document.getElementById("deviceChart"), {
        type: "pie",
        data: {
            labels: ["Desktop", "Mobile", "Tablet"],
            datasets: [
                {
                    data: [58, 32, 10],
                    backgroundColor: ["#3b82f6", "#22c55e", "#f59e0b"],
                    borderWidth: 0,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation,
        },
    });

    const regionChart = new Chart(document.getElementById("regionChart"), {
        type: "bar",
        data: {
            labels: ["North America", "Europe", "Asia", "Latin America"],
            datasets: [
                {
                    label: "Revenue",
                    data: [45000, 32000, 28000, 18000],
                    backgroundColor: "#3b82f6",
                    hoverBackgroundColor: "#2563eb",
                    borderRadius: 8,
                    borderWidth: 0,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation,
        },
    });

    charts = [salesChart, deviceChart, regionChart];
    updateChartTheme();
}

try {
    initCharts();
} catch (error) {
    console.error("No se pudieron inicializar los graficos:", error);
    showChartFallback();
}
