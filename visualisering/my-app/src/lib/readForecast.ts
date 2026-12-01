import {readFileSync} from "fs"
import {parse} from "csv-parse/sync"
import { Columns } from "lucide-react";

type Measurment = {
    time: string;
    power: number;
    w90: number
};

type CsvRows = {
    company_id: string;
    time: string;
    power: number;
    w90: number;
}

export async function readForecast(companyId:string, fileName1:string, fileName2:string) {
    let csvCompanyId="";
    switch(companyId){
        case "foretag1":
            csvCompanyId="A";
            break;
        case "foretag2":
            csvCompanyId="B";
            break;
        case "foretag3":
            csvCompanyId="C";
            break;
        case "foretag4":
            csvCompanyId="D";
            break;
        case "All":
            csvCompanyId="All"
    }

    const fileContent1 = readFileSync("data/forecast/48h/"+fileName1, "utf-8")
    const fileContent2 = readFileSync("data/forecast/48h/"+fileName2, "utf-8")

    const records1 = parse(fileContent1, {columns:true, skip_empty_lines:true})as CsvRows[]
    const records2 = parse(fileContent2, {columns:true, skip_empty_lines:true})as CsvRows[]
    const records = records1.concat(records2)
    const amountQuarter = 4*24

    const companyData: Measurment[] = [];
    

    if(csvCompanyId === "All"){
        //Dag1
        for(let i = 0; i< amountQuarter; i++){
            companyData.push({
                time: records1[i].time,
                power: Number(records1[i].power)+Number(records1[i+amountQuarter].power),
                w90: Number(records1[i].w90) + Number(records1[i+amountQuarter].w90)
            })
        }
        //Dag 2
        for(let i = 0; i<amountQuarter; i++){
            companyData.push({
                time: records2[i].time,
                power: Number(records2[i].power)+Number(records2[i+amountQuarter].power),
                w90: Number(records2[i].w90) + Number(records2[i+amountQuarter].w90)
            })
        }
    }

    else{
        for(const row of records){
            if(row.company_id === csvCompanyId){
                companyData.push({
                    time: row.time,
                    power: Number(row.power),
                    w90: Number(row.w90),
                });
            }
        }
    }

    return companyData;
}