/**
 * ========================================
 * 
 * PCA9685 INIT
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * SERVO CONTROL
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * CONTINUOUS SERVO
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * MOTOR CONTROL
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * STOP MOTORS
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * MOVEMENT
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * ULTRASONIC DISTANCE
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * CLAW FUNCTIONS
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * RADIO RECEIVE
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * AUTO SCAN
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * SAFETY STOP
 * 
 * ========================================
 */
/**
 * ========================================
 * 
 * INITIALIZATION
 * 
 * ========================================
 */
function setContinuousServo (channel: number, speed: number) {
    angle = 90 + speed * 0.9
    setServo(channel, angle)
}
function moveForward () {
    motorOn(1, currentSpeed, true)
    motorOn(2, currentSpeed, true)
    motorOn(3, currentSpeed, true)
    motorOn(4, currentSpeed, true)
}
function turnLeft () {
    motorOn(1, currentSpeed, false)
    motorOn(2, currentSpeed, true)
    motorOn(3, currentSpeed, false)
    motorOn(4, currentSpeed, true)
}
function getDistance () {
    pins.digitalWritePin(DigitalPin.P13, 0)
    control.waitMicros(2)
    pins.digitalWritePin(DigitalPin.P13, 1)
    control.waitMicros(10)
    pins.digitalWritePin(DigitalPin.P13, 0)
    let duration = pins.pulseIn(
        DigitalPin.P14,
        PulseValue.High,
        30000
    )
distance = duration / 58
    return Math.round(distance)
}
function clawOpen () {
    clawGripPos += 20
    if (clawGripPos > 180) {
        clawGripPos = 180
    }
    setServo(SERVO_CLAW_GRIP, clawGripPos)
}
function stopMotors () {
    for (let i = 1; i <= 4; i++) {

        motorOn(i, 0, false)
    }
}
radio.onReceivedString(function (msg) {
    basic.showString(msg)
    if (msg == "F") {
        moveForward()
    } else if (msg == "B") {
        moveBackward()
    } else if (msg == "L") {
        turnLeft()
    } else if (msg == "R") {
        turnRight()
    } else if (msg == "S") {
        stopMotors()
    } else if (msg == "CLAW_OPEN") {
        clawOpen()
    } else if (msg == "CLAW_CLOSE") {
        clawClose()
    }
})
function initPCA () {
    pins.i2cWriteNumber(
    CHIP_ADDRESS,
    0x00 << 8 | 0x06,
    NumberFormat.UInt16BE,
    false
    )
    basic.pause(100)
}
function turnRight () {
    motorOn(1, currentSpeed, true)
    motorOn(2, currentSpeed, false)
    motorOn(3, currentSpeed, true)
    motorOn(4, currentSpeed, false)
}
function setServo (channel: number, angle: number) {
    angle = Math.max(0, Math.min(180, angle))
    pulse = Math.round(102 + angle / 180 * 410)
    reg = 6 + channel * 4
    let buf = pins.createBuffer(5)
buf[0] = reg
    buf[1] = 0
    buf[2] = 0
    buf[3] = pulse & 0xFF
    buf[4] = (pulse >> 8) & 0xFF
    pins.i2cWriteBuffer(CHIP_ADDRESS, buf)
}
function moveBackward () {
    motorOn(1, currentSpeed, false)
    motorOn(2, currentSpeed, false)
    motorOn(3, currentSpeed, false)
    motorOn(4, currentSpeed, false)
}
function motorOn (motor: number, speed: number, reverse: boolean) {
    motorReg = MOT_REG_BASE + (motor - 1) * 8
    pwmVal = Math.round(speed * 40.95)
    let lowByte = pwmVal & 0xFF
let highByte = (pwmVal >> 8) & 0xFF
let buf2 = pins.createBuffer(5)
if (reverse) {
        buf2[0] = motorReg + 4
        buf2[1] = lowByte
        buf2[2] = highByte
        buf2[3] = 0
        buf2[4] = 0
    } else {
        buf2[0] = motorReg
        buf2[1] = lowByte
        buf2[2] = highByte
        buf2[3] = 0
        buf2[4] = 0
    }
    pins.i2cWriteBuffer(CHIP_ADDRESS, buf2)
}
function clawClose () {
    clawGripPos += 0 - 20
    if (clawGripPos < 0) {
        clawGripPos = 0
    }
    setServo(SERVO_CLAW_GRIP, clawGripPos)
}
let distance2 = 0
let pwmVal = 0
let motorReg = 0
let reg = 0
let pulse = 0
let distance = 0
let angle = 0
let clawGripPos = 0
let currentSpeed = 0
let SERVO_CLAW_GRIP = 0
let MOT_REG_BASE = 0
let CHIP_ADDRESS = 0
let SERVO_PLATFORM = 0
radio.setGroup(33)
radio.setTransmitPower(7)
CHIP_ADDRESS = 108
MOT_REG_BASE = 40
SERVO_CLAW_GRIP = 1
let SERVO_CLAW_WRIST = 2
let SERVO_CLAW_ARM = 3
let SERVO_ULTRASONIC = 4
let DISTANCE_RED = 15
currentSpeed = 80
let ultrasonicPos = 90
clawGripPos = 90
let clawWristPos = 90
let clawArmPos = 90
let scanDirection = 1
basic.showString("INIT")
initPCA()
setServo(SERVO_ULTRASONIC, 90)
basic.showIcon(IconNames.Yes)
basic.forever(function () {
    distance2 = getDistance()
    if (distance2 > 0 && distance2 < DISTANCE_RED) {
        stopMotors()
        basic.showIcon(IconNames.Skull)
    } else {
        basic.clearScreen()
    }
    basic.pause(50)
})
basic.forever(function () {
    ultrasonicPos += 10 * scanDirection
    if (ultrasonicPos >= 180) {
        ultrasonicPos = 180
        scanDirection = -1
    }
    if (ultrasonicPos <= 0) {
        ultrasonicPos = 0
        scanDirection = 1
    }
    setServo(SERVO_ULTRASONIC, ultrasonicPos)
    basic.pause(100)
})
