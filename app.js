const themeToggle =
    document.getElementById(
        "themeToggle"
    );

themeToggle.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );

    }
);

const ctx =
    document.getElementById(
        "salesChart"
    );

new Chart(ctx, {

    type:"line",

    data:{

        labels:[
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun"
        ],

        datasets:[{

            label:"Sales",

            data:[
                1200,
                1900,
                3000,
                2500,
                4200,
                5100
            ],

            borderWidth:3,

            tension:0.4

        }]

    },

    options:{

        responsive:true,

        maintainAspectRatio:true

    }

});

const deviceCtx =
    document.getElementById(
        "deviceChart"
    );

new Chart(deviceCtx, {

    type:"pie",

    data:{

        labels:[
            "Desktop",
            "Mobile",
            "Tablet"
        ],

        datasets:[{

            data:[
                58,
                32,
                10
            ]

        }]

    },

    options:{

        responsive:true,

        maintainAspectRatio:true

    }

    

});

function animateValue(id, start, end, duration){

    let current = start;

    const range = end - start;

    const increment = range / 100;

    const stepTime = duration / 100;

    const element = document.getElementById(id);

    const timer = setInterval(() => {

        current += increment;

        if(current >= end){

            current = end;

            clearInterval(timer);

        }

        element.innerText =
            Math.floor(current).toLocaleString();

    }, stepTime);

}

window.addEventListener("load", () => {

    animateValue(
        "revenue",
        0,
        24500,
        1500
    );

    animateValue(
        "users",
        0,
        1245,
        1500
    );

    animateValue(
        "orders",
        0,
        854,
        1500
    );

const menuToggle =
    document.getElementById(
        "menuToggle"
    );

const sidebar =
    document.querySelector(
        ".sidebar"
    );

menuToggle.addEventListener(
    "click",
    () => {

        sidebar.classList.toggle(
            "collapsed"
        );

    }
);

});

const regionCtx =
    document.getElementById(
        "regionChart"
    );

new Chart(regionCtx, {

    type:"bar",

    data:{

        labels:[
            "North America",
            "Europe",
            "Asia",
            "Latin America"
        ],

        datasets:[{

            label:"Revenue",

            data:[
                45000,
                32000,
                28000,
                18000
            ],

            borderWidth:1

        }]

    },

    options:{

        responsive:true,

        maintainAspectRatio:true

    }

});