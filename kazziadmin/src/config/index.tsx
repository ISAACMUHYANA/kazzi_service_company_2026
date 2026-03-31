import axios from "axios";
import CryptoJS from "crypto-js";
import { formatDistanceStrict } from "date-fns";

export const URL_API_AUTH = import.meta.env.VITE_API_SERVICE_AUTH;
export const URL_API_PATIENT = import.meta.env.VITE_API_SERVICE_PATIENT;

const key = "ma_clé_de_chiffrement_token_userhospi";
const key_refresh = "key_refresh_token"

const url_api_dev = URL_API_AUTH;

const var_ = {
    url_api_local: url_api_dev, // production
    url_service_patient: URL_API_PATIENT,
    token: null,
};

let token_Cripter: string | any = sessionStorage.getItem("onktxonktxmadm");
let token_Decripter: any;
export const initToken = () => {
    token_Cripter = sessionStorage.getItem("onktxonktxmadm");
    if (token_Cripter !== null) {
        const bytes = CryptoJS.AES.decrypt(token_Cripter, key);
        token_Decripter = bytes.toString(CryptoJS.enc.Utf8);

        return token_Decripter;
    }
};

let token_Cripter_refresh: string | any = sessionStorage.getItem("onktxonktxmrefreshhospi");
let token_Decripter_refresh: any;
export const initRefreshToken = () => {
    token_Cripter_refresh = sessionStorage.getItem("onktxonktxmrefreshhospi");
    if (token_Cripter_refresh !== null) {
        const bytes = CryptoJS.AES.decrypt(token_Cripter_refresh, key_refresh);
        token_Decripter_refresh = bytes.toString(CryptoJS.enc.Utf8);

        return token_Decripter_refresh;
    }
};
const getHttpRequest = async (
    route: any,
    data: any,
    method = "POST",
    content_type = "application/json"
) => {
    initToken();
    const url = var_.url_api_local + route;

    const config_api = {
        method: method,
        url: url,
        headers: {
            "Content-Type": content_type,
            Authorization:
                sessionStorage.getItem("onktxonktxmadm") == null ||
                    sessionStorage.getItem("onktxonktxmadm") == undefined
                    ? ""
                    : `Bearer ${initToken()}`,
            accept: "application/json",
        },
        data: data,
    };

    return await axios.request(config_api);
};

const getHttpRequestServicePatient = async (
    route: any,
    data: any,
    method = "POST",
    content_type = "application/json"
) => {
    initToken();
    const url = var_.url_service_patient + route;

    const config_api = {
        method: method,
        url: url,
        headers: {
            "Content-Type": content_type,
            Authorization:
                sessionStorage.getItem("onktxonktxmadm") == null ||
                    sessionStorage.getItem("onktxonktxmadm") == undefined
                    ? ""
                    : `Bearer ${initToken()}`,
            accept: "application/json",
        },
        data: data,
    };

    return await axios.request(config_api);
};

const getHttpRequestNotToken = async (
    route: any,
    data: any,
    method = "POST",
    content_type = "application/json"
) => {
    const url = var_.url_api_local + route;
    // console.log("Request : " + url)
    const config_api = {
        method: method,
        url: url,
        headers: {
            "Content-Type": content_type,
            Authorization: null,
            accept: "application/json",
        },
        data: data,
    };

    return await axios.request(config_api);
};

function geDateFormat(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        return "Invalid date";
    }
    const now = new Date();
    const relativeDate = formatDistanceStrict(date, now, { addSuffix: true });
    return relativeDate;
}

function formatDate(dateString: string): string {
    const date = new Date(dateString);
    const options: any = {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    };
    const formattedDate = `${date.toLocaleDateString("fr-fr", options)}`;
    return formattedDate;
}

export const getMessageError = (error: any): string | any => {
    let code = 200;
    let message = "An unexpected error occurred.";
    if (error.response) {
        code = error.response.status;
        message = error.response.data.message;
    } else if (error.code === "ECONNABORTED") {
        return "The internet connection has timed out.";
    } else if (error.code === "ENOTFOUND" || error.code === "EAI_AGAIN") {
        return "Unable to connect to the Internet.";
    } else if (error.code === "ETIMEDOUT") {
        return "The internet connection has timed out due to an exceeded wait time.";
    } else if (error.code === "ECONNREFUSED") {
        return "The connection was denied by the remote server.";
    } else if (error.code === "ENETUNREACH") {
        return "The network is not accessible.";
    } else if (error.code === "EHOSTUNREACH") {
        return "The remote host is not reachable.";
    } else if (error.code === "ECONNRESET") {
        return "The connection has been reset by the remote peer.";
    }
    switch (code) {
        case 200:
            return message;
        case 401:
            return (window.location.href = '/login');
        case 403:
            return (window.location.href = '/login');
        case 404:
            return message;
        case 409:
            return message;
        case 422:
            return message;
        case 500:
            return message;
        case 400:
            return (window.location.href = '/login');
        default:
            return message;
    }
};

export default {
    var_,
    getHttpRequestNotToken,
    getHttpRequest,
    getHttpRequestServicePatient,
    geDateFormat,
    formatDate
}