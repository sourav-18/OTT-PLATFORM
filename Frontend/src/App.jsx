import React from 'react'
import DashboardComponent from './components/DashboardComponent'
import AlertComponent from './components/AlertComponent'
import { initSocket } from './socket/socket'
import reducerAction from './utils/reducerActionUtil';
import { useEffect } from 'react';
import { AllState } from './context/Context';

function App() {
  const { dispatch } = AllState();

  useEffect(() => {
    const socket = initSocket();
    socket.on("pong", () => console.log("pong ...."));
    socket.emit("ping");
    dispatch({ type: reducerAction.socketSet, payload: socket });
  }, [])

  return (
    <div>
      <AlertComponent />
      <DashboardComponent />
    </div>
  )
}

export default App