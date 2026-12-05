import {readFileSync} from "fs"
import {parse} from "csv-parse/sync"
import { Columns } from "lucide-react";

type Measurment = {
    time: string;
    power: number;
    w90: number;
    ownW90: number;
};

type CsvRows = {
    company_id: string;
    time: string;
    power: number;
    w90: number;
}



export async function readForecast(companyId:string, fileName1:string, fileName2:string, overview: boolean) {
    let csvCompanyId="";
    let companyIndex=0;
    switch(companyId){
        case "foretag1":
            csvCompanyId="A";
            companyIndex=0
            break;
        case "foretag2":
            csvCompanyId="B";
            companyIndex=1;
            break;
        case "foretag3":
            csvCompanyId="C";
            companyIndex=2;
            break;
        case "foretag4":
            csvCompanyId="D";
            companyIndex=3;
            break;
    }

    const fileContent1 = readFileSync("data/forecast/48h/"+fileName1, "utf-8")
    const fileContent2 = readFileSync("data/forecast/48h/"+fileName2, "utf-8")

    const records1 = parse(fileContent1, {columns:true, skip_empty_lines:true})as CsvRows[]
    const records2 = parse(fileContent2, {columns:true, skip_empty_lines:true})as CsvRows[]
    const records = records1.concat(records2)
    const amountQuarter = 4*24

    const companyData: Measurment[] = [];
    

    if(overview){
        //Dag1
        for(let i = 0; i< amountQuarter; i++){
            companyData.push({
                time: records1[i].time,
                power: Number(records1[i].power)+Number(records1[i+amountQuarter].power)+Number(records1[i+amountQuarter*2].power)+Number(records1[i+amountQuarter*3].power),
                w90: Number(records1[i].w90) + Number(records1[i+amountQuarter].w90)+Number(records1[i+amountQuarter*2].w90)+Number(records1[i+amountQuarter*3].w90),
                ownW90: Number(records1[i + amountQuarter*companyIndex].w90)
            })
        }
        //Dag 2
        for(let i = 0; i<amountQuarter; i++){
            companyData.push({
                time: records2[i].time,
                power: Number(records2[i].power)+Number(records2[i+amountQuarter].power)+Number(records2[i+amountQuarter*2].power)+Number(records2[i+amountQuarter*3].power),
                w90: Number(records2[i].w90) + Number(records2[i+amountQuarter].w90)+Number(records2[i+amountQuarter*2].w90)+Number(records2[i+amountQuarter*3].w90),
                ownW90: Number(records2[i + amountQuarter*companyIndex].w90)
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
                    ownW90: 0
                });
            }
        }
    }

    

    return companyData;
}