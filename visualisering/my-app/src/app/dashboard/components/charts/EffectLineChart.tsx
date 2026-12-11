"use client";

import {useState} from "react";
import{LineChart,Line,XAxis,YAxis, ResponsiveContainer, Tooltip, Label, ReferenceLine, Legend} from "recharts";
import DropDowns from "../Dropdown";
import { Measurment } from "@/lib/types";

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

    const [visibleLines, setVisibleLines] = useState({power: true, w90: true, optimized_data: true, ownW90: true})

    const handleLegendClick = (entry: any) => {
    const key = entry.dataKey;

    setVisibleLines({
        ...visibleLines,
        [key]: !visibleLines[key as keyof typeof visibleLines]
        });
    };

    let chartData=props.data48h
    let domain=[0,500];
    let ticks=[0,100,200,300,400,500];

    if (props.overview){
        domain=[0,1500];
        ticks=[0,250,500,750,1000,1250,1500];
    }

    let numberOfPoints = Number(hours)*4;
    let startIndex = numberOfPoints*(Number(interval)-1)
    let visibleData = chartData.slice(startIndex,startIndex+numberOfPoints);

    if(period==="14d"){
        numberOfPoints = Number(days)*96;
        startIndex = (Number(day)-1)*numberOfPoints;
 
        chartData=props.data14d;
        visibleData = chartData.slice(startIndex,startIndex+numberOfPoints);
    }

    return(
        <div className="chart-panel">
            <DropDowns period={period} setPeriod={setPeriod} hours={hours} setHours={setHours} interval={interval} setInterval={setInterval} day={day} setDay={setDay} days={days} setDays={setDays}/>
            <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                <LineChart data={visibleData} margin={{bottom:40, left:20}}>
            
                    <XAxis dataKey={"time"} tickFormatter={(time)=>time.slice(11,16)} niceTicks="auto">
                        <Label value="Tid (klockslag)" offset={-10} position="insideBottom" />
                    </XAxis>

                    <YAxis domain={domain} ticks ={ticks}>
                        <Label value="Effekt (kW)" angle={270} offset={0} position={"insideLeft"} />
                    </YAxis>

                    <Tooltip formatter={(value) => [`${Number(value).toFixed(2)} kW`]}/>
                    <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingTop: "5px" }} onClick={handleLegendClick}/>
                    <Line dataKey={"optimized_data"} hide={!visibleLines.optimized_data} strokeWidth={3} type="monotone" dot={false} stroke={"green"} name="Optimerad effektanvädning" />
                    <Line dataKey={"w90"} hide={!visibleLines.w90} strokeWidth={3} type="monotone" dot={false} name="Övre prognos - 90%"/>
                    <Line dataKey={"power"} hide={!visibleLines.power} strokeWidth={3} type="monotone" dot={false} stroke={"lightblue"} name="Förväntad effekt - prognostiserad elanvändning"/>
                    {props.overview &&
                    <Line dataKey={"ownW90"} hide={!visibleLines.ownW90} strokeWidth={3} type="monotone" dot={false} stroke={"orange"} name="Mitt företags effekt"/>
                    }
                    <ReferenceLine x={props.data48h[props.currentTimeIndex].time} label={{value: "Aktuell tid", position: "insideTopRight", fill: "red"}} stroke="red" strokeWidth={2}/>
                    
                </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}