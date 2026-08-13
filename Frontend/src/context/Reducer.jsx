import reducerAction from "../utils/reducerActionUtil";

export default function Reducer(state, action) {
    switch (action.type) {
        case reducerAction.alertDetailsSet:
            return { ...state, alertDetails: action.payload }
        case reducerAction.socketSet:
            return { ...state, socket: action.payload }
        default:
            return state;
    }
}