import {readFileSync} from "fs"
import {parse} from "csv-parse/sync"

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



export async function readForecast(companyId:string, fileNames: string[], forecastType: "48h" | "14d", overview: boolean) {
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

    const records: CsvRows[][]= [];

    for(let i = 0; i<fileNames.length; i++){
        const fileContent = readFileSync("data/forecast/"+forecastType+"/"+fileNames[i], "utf-8")
        const parsedRecord=parse(fileContent, {columns:true, skip_empty_lines:true}) as CsvRows[]
        records.push(parsedRecord)
    }

    const amountQuarter = 4*24

    const companyData: Measurment[] = [];
    

    if(overview){
        for(let day=0; day<records.length; day++){
            for(let quarter=0; quarter<amountQuarter; quarter++){
                companyData.push({
                    time: records[day][quarter].time,
                    power: Number(records[day][quarter].power)+Number(records[day][quarter+amountQuarter].power)+Number(records[day][quarter+amountQuarter*2].power)+Number(records[day][quarter+amountQuarter*3].power),
                    w90: Number(records[day][quarter].w90)+Number(records[day][quarter+amountQuarter].w90)+Number(records[day][quarter+amountQuarter*2].w90)+Number(records[day][quarter+amountQuarter*3].w90),
                    ownW90: Number(records[day][quarter+amountQuarter*companyIndex].w90)
                })
            }
        }
    }

    else{
        for(const record of records)
            for(const row of record){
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