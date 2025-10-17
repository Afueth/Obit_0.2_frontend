/*
 Created on 06-02-2025
 Project: frontend
 Author: Donis Abraham
*/
import EmailUnitCard from "@/components/email-server/email_unit_card.jsx";
import {useEffect, useState} from "react";
import FetchUnitsMailID from "@/api/mail_router/fetchUnitsMailID.jsx";

export default function MailServer() {
    const [units, setunits] = useState([]);
    useEffect(() => {
        const fetchData = async () => {
            const response = await FetchUnitsMailID()
            if (response?.data) {
                setunits(response?.data)
            }
        };
        fetchData();
    }, [])


    return (
        <div className="w-full flex flex-col h-full rounded-lg border-2 border-primary-background p-5">
            <div className="w-full h-full  justify-center">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                    {Array.isArray(units) && units.map((unit) => (
                        <EmailUnitCard
                            key={unit.id}
                            unit={unit.unit_code}
                            unitname={unit.unit_name}
                            unitmail={unit.unit_email}
                        />
                    ))}

                </div>
            </div>
        </div>
    )
}