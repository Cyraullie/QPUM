import { useEffect, useState } from "react";
import { verifyEmail } from "../api/auth";


export default function VerifyEmail(){

    const [status,setStatus] = useState(
        "Verifying email..."
    );

    useEffect(()=>{
        async function verify(){
            const params = new URLSearchParams(
                window.location.search
            );

            const id = params.get("id");
            const token = params.get("token");


            if(!id || !token){
                setStatus(
                    "Invalid verification link"
                );
                return;
            }


            try {
                const response = await verifyEmail(id, token);

                if(response.success){
                    setStatus(
                        "Email verified successfully!"
                    );
                }
                else{
                    setStatus(
                        response.error ??
                        "Verification failed"
                    );
                }

            }
            catch(error){
                setStatus(
                    "Verification failed"
                );
            }
        }

        verify();
    },[]);


    return (
        <div className="flex justify-center mt-20">
            <h1 className="text-xl">
                {status}
            </h1>
        </div>
    );
}