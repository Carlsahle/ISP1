"use client";
type DropDownProps = {
    period: string;
    setPeriod: (period: string) => void;
    hours: string;
    setHours: (hours: string) => void;
    interval: string;
    setInterval: (interval: string) => void;
    day: string;
    setDay: (day: string) => void;
    days: string;
    setDays: (days: string) => void;
}

export default function DropDowns(props: DropDownProps){
    
    const numberOfIntervals = 48 / Number(props.hours);
    const timeOptions = [];
    for(let i=0; i<numberOfIntervals; i++){
        const startTime = i*Number(props.hours);
        const endTime = startTime+Number(props.hours);

        timeOptions.push(
        <option key={i} value={i+1}>
            {startTime}:00 - {endTime}:00
        </option>)
    }

    const numberOfDays = 14 / Number(props.days);
    const dayOptions = [];
    for(let i=0; i< numberOfDays; i++){
        const startDay = i*Number(props.days);
        const endDay = startDay+Number(props.days)
        dayOptions.push(
            <option key={i} value={i+1}>
                Dag {startDay} - Dag {endDay}
            </option>
        )
    }

    return(
        <div className="chart-controls">
            <label>Prognosperiod: </label>
            <select onChange={(event) => props.setPeriod(event.target.value)}>
                <option value="48h">48 Timmar</option>
                <option value="14d">14 Dagar</option>
            </select>

            {props.period === "48h" && (
                <div>
                    <label>Antalet timmar: </label>
                    <select value={props.hours} onChange={(event)=> {props.setHours(event.target.value); props.setInterval("1");}}>
                        <option key="1"value="1">1 Timme</option>
                        <option key="6"value="6">6 Timmar</option>
                        <option key="12"value="12">12 Timmar</option>
                        <option key="24"value="24">24 Timmar</option>
                        <option key="48"value="48">48 Timmar</option>
                    </select>
                </div>
            )}

            {props.period === "48h" && (
                <div>
                    <label>Visningsintervall: </label>
                    <select value={props.interval} onChange={(event) => props.setInterval(event.target.value)}>
                        {timeOptions}
                    </select>
                </div>
            )}

            {props.period === "14d" && (
                <div>
                    <label>Antalet dagar: </label>
                    <select value ={props.days} onChange={(event)=> {props.setDays(event.target.value); props.setDay("1")}}>
                    <option key="1" value="1">1 Dag</option>
                    <option key="7" value="7">7 Dagar</option>                    
                    <option key="14" value="14">14 Dagar</option>
                    </select>
                </div>
            )}

            {props.period === "14d" && (
                <div>
                    <label>Visningsintervall: </label>
                    <select value={props.day} onChange={(event) => props.setDay(event.target.value)}>
                        {dayOptions}
                    </select>
                </div>
            )}
        </div>
    );
}