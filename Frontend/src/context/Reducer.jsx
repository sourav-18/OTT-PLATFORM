import reducerAction from "../utils/reducerActionUtil";

export default function Reducer(state, action) {
    switch (action.type) {
        case reducerAction.alertDetailsSet:
            return { ...state, alertDetails: action.payload }
        default:
            return state;
    }
}