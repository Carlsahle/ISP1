"use client";

import {useState} from "react";
import{LineChart,Line,XAxis,YAxis, ResponsiveContainer, Tooltip, Label, ReferenceLine, Legend} from "recharts";

type Measurment = {
    time: string;
    power: number;
    w90: number;
    ownW90: number
}

type EffectLineChartProps = {
    data48h: Measurment[];
    data14d: Measurment[];
    currentTimeIndex: number;
    overview: boolean;
}


export default function EffectLineChart(props: EffectLineChartProps){
    const [period, setPeriod] = useState("48h")
    const [hours, setHours] = useState("48")
    const [interval, setInterval] = useState("1")
    const [days, setDays] = useState("14")
    const [day, setDay] = useState ("1")

    let chartData=props.data48h
    let domain=[0,400];
    let ticks=[0,100,200,300,400];

    if (period == "14d"){
        chartData=props.data14d
    }

    if (props.overview){
        domain=[0,800];
        ticks=[0,200,400,600,800];
    }

    const numberOfPoints = Number(hours)*4;
    const numberOfIntervals = 48 / Number(hours);
    const startIndex = numberOfPoints*(Number(interval)-1)
    const visibleData = chartData.slice(startIndex,startIndex+numberOfPoints);
    const intervalOptions = [];
    const timeOptions = [];



    for(let i=0; i<numberOfIntervals; i++){
        const startTime = i*Number(hours);
        const endTime = startTime+Number(hours);

        timeOptions.push(
        <option key={i} value={i+1}>
            {startTime}:00 - {endTime}:00
        </option>)
    }

    for(let i=1; i <= numberOfIntervals; i++){
        intervalOptions.push(
            <option value={i} key={i}>
                Intervall {i}
            </option>
        )
    }

    return(
        <div className="chart-controls">
            <select onChange={(event) => setPeriod(event.target.value)}>
                <option value="48h">48 timmar</option>
                <option value="14d">14 dagar</option>
            </select>

            {period === "48h" && (
                <select value={hours} onChange={(event)=> {setHours(event.target.value); setInterval("1");}}>
                    <option key="1"value="1">1 timme</option>
                    <option key="6"value="6">6 timmar</option>
                    <option key="12"value="12">12 timmar</option>
                    <option key="24"value="24">24 timmar</option>
                    <option key="48"value="48">48 timmar</option>
                </select>
            )}

            {period === "48h" && (
                <select value={interval} onChange={(event) => setInterval(event.target.value)}>
                    {timeOptions}
                </select>
            )}

            
            <ResponsiveContainer width={"100%"} height={400}>
                <LineChart data={visibleData} margin={{bottom:40, left:20}}>
            
                    <XAxis dataKey={"time"} tickFormatter={(time)=>time.slice(11,16)} niceTicks="auto">
                        <Label value="Tid (klockslag)" offset={-10} position="insideBottom" />
                    </XAxis>

                    <YAxis domain={domain} ticks ={ticks}>
                        <Label value="Effekt (kW)" angle={270} offset={0} position={"insideLeft"} />
                    </YAxis>

                    <Tooltip/>
                    <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingTop: "5px" }}/>
                    <Line dataKey={"w90"} strokeWidth={3} type="monotone" dot={false} name="Övre prognos - 90%"/>
                    <Line dataKey={"power"} strokeWidth={3} type="monotone" dot={false} stroke={"lightblue"} name="Förväntad effekt - prognostiserad elanvändning"/>
                    {props.overview &&
                    <Line dataKey={"ownW90"} strokeWidth={3} type="monotone" dot={false} stroke={"orange"} name="Mitt företags effekt"/>
                    }
                    <ReferenceLine x={props.data48h[props.currentTimeIndex].time} label={{value: "Aktuell tid", position: "insideTopRight", fill: "red"}} stroke="red" strokeWidth={2}/>
                    
                </LineChart>
            </ResponsiveContainer>

        </div>    
    );
}