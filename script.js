let totalLane = 5;
let currentLane = 2;
let currentSpeed = 1; // lower = faster
let timer = 0;
let totalPoints= 0;
let obstacleSpeed = 3;
let obstacleInterval = 7000;
let fuelObstacleInterval = 10000;

// Player lanes
let lanePositions = [
    { bottom: "120px", left: "15px" },
    { bottom: "120px", left: "105px" },
    { bottom: "120px", left: "195px" },
    { bottom: "120px", left: "290px" },
    { bottom: "120px", left: "380px" }
];

// Multiple obstacle car images
let obstacleCars = [
    './images/car1.png',
    './images/car2.png',
    './images/car3.png',
    './images/car4.png',
    './images/car5.png'
];

// Start game
$(document).ready(function() {
    setCarPosition(lanePositions[currentLane].bottom, lanePositions[currentLane].left);
    startTimer();
    spawnObstacles();
    spawnFuelPoints();
});

// Move car
$(document).keydown(function(e) {
    if(e.which === 39 && currentLane < totalLane - 1) { // Right
        currentLane++;
        setCarPosition(lanePositions[currentLane].bottom, lanePositions[currentLane].left);
    } 
    else if(e.which === 37 && currentLane > 0) { // Left
        currentLane--;
        setCarPosition(lanePositions[currentLane].bottom, lanePositions[currentLane].left);
    }
});

// Player position
function setCarPosition(bottom, left) {
    $("#carContainer").css({ bottom, left });
    setCarSpeed(currentSpeed);
}

// Road lines speed
function setCarSpeed(speed) {
    let fast = `moveLines ${speed}s linear infinite`;
    $(".line").css("animation", fast);
    console.log(fast)
}

// Timer
function startTimer() {
    timer++;
    $("#time").html(toTime(timer));

    // Every 15 seconds, speed up a bit
    // if (timer % 15 === 0 && currentSpeed > 0.2) {
    //     currentSpeed -= 0.05;
    // }

    setTimeout(startTimer, 1000);
}

function toTime(seconds) {
    let date = new Date(null);
    date.setSeconds(seconds);
    return date.toISOString().substr(11, 8);
}

let laneCooldown = Array(totalLane).fill(0);
let fuelLaneCooldown = Array(totalLane).fill(0);

function spawnObstacles() {
    setInterval(() => {
        let lane = Math.floor(Math.random() * totalLane);

        let now = Date.now();
        if (now - laneCooldown[lane] < 1200) {
            return;
        }

        let left = lanePositions[lane].left;
        //let speed = currentSpeed + Math.random() * 0.5;
        let speed = currentSpeed;

        let carImg = obstacleCars[Math.floor(Math.random() * obstacleCars.length)];

        let obstacle = $("<div></div>")
            .addClass("obstacle-car")
            .css({
                left: left,
                backgroundImage: `url(${carImg})`,
                animationDuration: `${speed + obstacleSpeed}s`
            });

        $("#obstacles").append(obstacle);

        laneCooldown[lane] = now;

        //setTimeout(() => obstacle.remove(), (speed + 1.5) * 1000);

        checkCollision(obstacle, lane);
    }, obstacleInterval * currentSpeed);
}

function spawnFuelPoints() {
    setInterval(() => {
        let lane = Math.floor(Math.random() * totalLane);

        let now = Date.now();
        if (now - fuelLaneCooldown[lane] < 1200) {
            return;
        }

        let left = lanePositions[lane].left;
        let speed = currentSpeed;

        let fuelImg = "./images/fuel.png";

        let obstacle = $("<div></div>")
            .addClass("obstacle-fuel")
            .css({
                left: left,
                backgroundImage: `url(${fuelImg})`,
                animationDuration: `${speed + obstacleSpeed}s`
            });

        $("#obstacles").append(obstacle);

        fuelLaneCooldown[lane] = now;

        checkCollision(obstacle, lane);
    }, fuelObstacleInterval * currentSpeed);
}

// Collision detection
function checkCollision(obstacle, lane) {
    let checkInterval = setInterval(() => {
        let car = $("#carContainer").offset();
        let obs = obstacle.offset();
        let padHeight = $("#gameContainer").height();

        if(obs.top > padHeight) {
            obstacle.remove();
            return false;
        }

        if (!obs || !car) return;

        if (obstacle.hasClass("obstacle-car") && currentLane === lane &&obs.top + 80 >= car.top && obs.top <= car.top + 80) {
            clearInterval(checkInterval);
            alert("💥 Game Over!");
            location.reload();
        } else if(obstacle.hasClass("obstacle-fuel") && currentLane === lane &&obs.top + 80 >= car.top && obs.top <= car.top + 80) {
            totalPoints = totalPoints + 5   ;
            $("#left-wrapper #points").html(totalPoints);
            obstacle.remove();
            if(totalPoints > 10 && totalPoints < 20) {
                currentSpeed = 0.8;
                obstacleSpeed = 4;
            } else if(totalPoints > 20 && totalPoints < 30) {
                currentSpeed = 0.7;
                obstacleSpeed = 3.5;
            } else if(totalPoints > 30 && totalPoints < 40) {
                currentSpeed = 0.6;
                obstacleSpeed = 3;
            } else if(totalPoints > 40 && totalPoints < 50) {
                currentSpeed = 0.5;
                obstacleSpeed = 2.5;
            } else if(totalPoints > 50 && totalPoints < 60) {
                currentSpeed = 0.4;
                obstacleSpeed = 2;
            } else if(totalPoints > 60 && totalPoints < 70) {
                currentSpeed = 0.3;
                obstacleSpeed = 1.5;
            } else if (totalPoints > 70) {
                currentSpeed = 0.2;
                obstacleSpeed = 1;
            }
            setCarSpeed(currentSpeed);
        }
    }, 50);
}
