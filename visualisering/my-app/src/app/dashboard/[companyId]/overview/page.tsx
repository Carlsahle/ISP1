import EffectLineChart from "../../components/charts/EffectLineChart";
import EffectBarChart from "../../components/charts/EffectBarChart";
import { readForecast } from "@/lib/readForecast";

export default function Overview(){
    return(
        <div className="dashboard-content">
            <h1>Vårt område</h1>
            
            <section className="data-cards">
                
                <section className="data-card">
                    <h2>Effektbehov</h2>
                    <p>Aktuellt effektbehov</p>
                    <h3>8,4 MW</h3>
                </section>

                <section className="data-card">
                    <h2>Energiförbrukning</h2>
                    <p>Total förbrukning</p>
                    <h3>1200 kWh</h3>
                </section>
            </section>

            <section className="data-cards">
                <section className="data-card">
                    <h2> Effektbehov över tid </h2>
                    <EffectLineChart data48h={[]} data14d={[]} index={0} />
                </section>
            </section>


        </div>
    );
}