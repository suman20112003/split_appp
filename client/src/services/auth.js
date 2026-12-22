import * as api from '../api/index'
import configData from '../config.json'

export const login = async (formData, setShowAlert, setAlertMessage) => {
    try{
        const  {data}  = await api.loginIn(formData)
        localStorage.setItem("profile", JSON.stringify(data))
        window.location.href=configData.DASHBOARD_URL
        return data
    }catch(err){
        setShowAlert(true)
        setAlertMessage(err.response?.data?.message || "Oops! Something went worng")
        return false
    }
}

export const register = async (formData, setShowAlert, setAlertMessage) => {
    try{
        const {data} = await api.register(formData)
        setShowAlert(true)
        setAlertMessage(data.message)
        return data
    }catch(err){
        setShowAlert(true)
        setAlertMessage(err.response?.data?.message || "Oops! Something went worng")
        return false
    }
}

export const verifyEmail = (formData) => api.verifyEmail(formData)

export const requestPasswordReset = (formData) => api.requestPasswordReset(formData)

export const resetPassword = (formData) => api.resetPassword(formData)

export const logout = () =>{
    localStorage.removeItem("profile");
    window.location.href=configData.LOGIN_URL
}


export const getUser = async (formData, setShowAlert, setAlertMessage) => {
    try{
        //registering user to the DB
        const data = await api.getUser(formData)
        return data
    }catch(err){
        setShowAlert(true)
        err.response.status === 400 || err.response.status === 401
        ? setAlertMessage(err.response.data.message) : setAlertMessage("Oops! Something went worng")
        return false
    }
}

export const getEmailList = async (setShowAlert, setAlertMessage) => {
    try{
        const data = await api.getEmailList()
        return data 
    }catch(err){
        if (setShowAlert && setAlertMessage) {
            setShowAlert(true)
            setAlertMessage(err.response?.status === 403 || err.response?.status === 401
                ? 'Your session may have expired. Please sign out and sign in again.'
                : 'Could not load group members. Check the server connection and try again.')
        }
        return null 
    }
}

export const deleteUser = async(data, setShowAlert, setAlertMessage) => {
    try{
        const response = await api.deleteUser(data)
        localStorage.removeItem("profile")
        window.location.href=configData.USER_DELETED_URL
    }catch(err){
        setShowAlert(true)
         err.response.status === 400 || err.response.status === 401
         ? setAlertMessage(err.response.data.message) : setAlertMessage("Oops! Something went worng")
        return false
    }
}

export const updatePassword = async (formData, setShowAlert, setAlertMessage, showHomeAlert, homeAlertMessage) => {
    try{
        //registering user to the DB
        const {data} = await api.updatePassword(formData)
        showHomeAlert(true)
        homeAlertMessage("Password Updated Sucessfully!")
        return true
    }catch(err){
        setShowAlert(true)
        err.response.status === 400 || err.response.status === 401
        ? setAlertMessage(err.response.data.message) : setAlertMessage("Oops! Something went worng")
        return false
    }
}


export const editUser = async (formData, setShowAlert, setAlertMessage, showHomeAlert, homeAlertMessage) => {
    try{
        //registering user to the DB
        const {data} = await api.editUser(formData)
        showHomeAlert(true)
        homeAlertMessage("User Updated Sucessfully!")
        return true
    }catch(err){
        setShowAlert(true)
        err.response.status === 400 || err.response.status === 401
        ? setAlertMessage(err.response.data.message) : setAlertMessage("Oops! Something went worng")
        return false
    }
}