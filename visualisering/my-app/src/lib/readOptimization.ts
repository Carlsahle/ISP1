import {readFileSync} from "fs"
import {parse} from "csv-parse/sync"

type OptimizationData = {
    time: string;
    opt_power: number;
    opt_delta: number;
    price_energy_quarter: number;
    price_energy_day: number;
    price_energy_day_before: number;
    price_energy_day_after: number;
    co2_day: number;
};

type CsvRows = {
    company_id: string;
    time: string;
    optimized_kw: string;
    optimization_delta_kw: string;
    price_sek_kwh: string;
    day_energy_kwh: string;
    day_cost_before_sek: string;
    day_cost_after_sek: string;
    day_co2_kg: string;
}

export async function readOptimization(companyId:string, fileNames:string[], optimizationType: "48h" | "14d" | "plan",  overview: boolean) {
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
        const fileContent = readFileSync("data/optimization/"+optimizationType+"/"+fileNames[i], "utf-8")
        const parsedRecord=parse(fileContent, {columns:true, skip_empty_lines:true}) as CsvRows[]
        records.push(parsedRecord)
    }

    const amountQuarter = 4*24

    const companyData: OptimizationData[] = [];
    

    
    if(overview){
        for(let day=0; day<records.length; day++){
            for(let quarter=0; quarter<amountQuarter; quarter++){
                companyData.push({
                    time: records[day][quarter].time,
                    opt_power: Number(records[day][quarter].optimized_kw)+Number(records[day][quarter+amountQuarter].optimized_kw)+Number(records[day][quarter+amountQuarter*2].optimized_kw)+Number(records[day][quarter+amountQuarter*3].optimized_kw),
                    opt_delta: Number(records[day][quarter].optimization_delta_kw)+Number(records[day][quarter+amountQuarter].optimization_delta_kw)+Number(records[day][quarter+amountQuarter*2].optimization_delta_kw)+Number(records[day][quarter+amountQuarter*3].optimization_delta_kw),
                    price_energy_quarter: Number(records[day][quarter].price_sek_kwh)+Number(records[day][quarter+amountQuarter].price_sek_kwh)+Number(records[day][quarter+amountQuarter*2].price_sek_kwh)+Number(records[day][quarter+amountQuarter*3].price_sek_kwh),
                    price_energy_day: Number(records[day][quarter].day_energy_kwh)+Number(records[day][quarter+amountQuarter].day_energy_kwh)+Number(records[day][quarter+amountQuarter*2].day_energy_kwh)+Number(records[day][quarter+amountQuarter*3].day_energy_kwh),
                    price_energy_day_before: Number(records[day][quarter].day_cost_before_sek)+Number(records[day][quarter+amountQuarter].day_cost_before_sek)+Number(records[day][quarter+amountQuarter*2].day_cost_before_sek)+Number(records[day][quarter+amountQuarter*3].day_cost_before_sek),
                    price_energy_day_after: Number(records[day][quarter].day_cost_after_sek)+Number(records[day][quarter+amountQuarter].day_cost_after_sek)+Number(records[day][quarter+amountQuarter*2].day_cost_after_sek)+Number(records[day][quarter+amountQuarter*3].day_cost_after_sek),
                    co2_day: Number(records[day][quarter].day_co2_kg)+Number(records[day][quarter+amountQuarter].day_co2_kg)+Number(records[day][quarter+amountQuarter*2].day_co2_kg)+Number(records[day][quarter+amountQuarter*3].day_co2_kg),
                })
            }
        }
    }

    else {
        for(const record of records)
            for(const row of record){
                if(row.company_id === csvCompanyId){
                    companyData.push({
                        time: row.time,
                        opt_power: Number(row.optimized_kw),
                        opt_delta: Number(row.optimization_delta_kw),
                        price_energy_quarter: Number(row.price_sek_kwh),
                        price_energy_day: Number(row.day_energy_kwh),
                        price_energy_day_before: Number(row.day_cost_before_sek),
                        price_energy_day_after: Number(row.day_cost_after_sek),
                        co2_day: Number(row.day_co2_kg)
                    });
                }
            }
    }
    return companyData;
}