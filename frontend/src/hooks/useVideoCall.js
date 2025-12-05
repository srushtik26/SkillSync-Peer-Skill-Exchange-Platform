import { useState, useRef, useEffect } from "react";
import { io } from "socket.io-client";

const useVideoCall = (roomId, userId, partnerId) => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const socketRef = useRef(null);

  const signalingServerUrl = import.meta.env.VITE_SIGNALING_SERVER || "http://localhost:5001";

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [localStream]);

  const initializeSocket = () => {
    socketRef.current = io(signalingServerUrl, {
      transports: ["websocket"],
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to signaling server");
      socketRef.current.emit("join-room", { roomId, userId });
    });

    socketRef.current.on("offer", async ({ offer, fromUserId }) => {
      if (fromUserId !== partnerId) return;
      await handleOffer(offer);
    });

    socketRef.current.on("answer", async ({ answer, fromUserId }) => {
      if (fromUserId !== partnerId) return;
      await handleAnswer(answer);
    });

    socketRef.current.on("ice-candidate", async ({ candidate, fromUserId }) => {
      if (fromUserId !== partnerId) return;
      if (peerConnectionRef.current && candidate) {
        await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      }
    });

    socketRef.current.on("call-ended", () => {
      endCall();
    });

    socketRef.current.on("user-joined", ({ userId: joinedUserId }) => {
      if (joinedUserId === partnerId) {
        setIsConnecting(false);
        setIsCallActive(true);
      }
    });
  };

  const createPeerConnection = () => {
    const configuration = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        // Add TURN server if available
        // {
        //   urls: import.meta.env.VITE_TURN_SERVER_URL,
        //   username: import.meta.env.VITE_TURN_SERVER_USERNAME,
        //   credential: import.meta.env.VITE_TURN_SERVER_PASSWORD,
        // },
      ],
    };

    const pc = new RTCPeerConnection(configuration);

    // Add local tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        pc.addTrack(track, localStream);
      });
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      setRemoteStream(remoteStream);
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit("ice-candidate", {
          candidate: event.candidate,
          roomId,
          targetUserId: partnerId,
        });
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  };

  const handleOffer = async (offer) => {
    const pc = createPeerConnection();
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socketRef.current.emit("answer", {
      answer,
      roomId,
      targetUserId: partnerId,
    });
  };

  const handleAnswer = async (answer) => {
    if (peerConnectionRef.current) {
      await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
    }
  };

  const startCall = async () => {
    try {
      setIsConnecting(true);

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Initialize socket
      initializeSocket();

      // Create peer connection
      const pc = createPeerConnection();

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      socketRef.current.emit("offer", {
        offer,
        roomId,
        targetUserId: partnerId,
      });

      setIsCallActive(true);
    } catch (error) {
      console.error("Error starting call:", error);
      alert("Failed to start video call. Please check your camera and microphone permissions.");
      setIsConnecting(false);
    }
  };

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = isMuted;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = isVideoOff;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const endCall = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (socketRef.current) {
      socketRef.current.emit("end-call", { roomId });
      socketRef.current.disconnect();
    }

    setLocalStream(null);
    setRemoteStream(null);
    setIsCallActive(false);
    setIsConnecting(false);
    setIsMuted(false);
    setIsVideoOff(false);
  };

  return {
    localVideoRef,
    remoteVideoRef,
    isMuted,
    isVideoOff,
    isCallActive,
    isConnecting,
    startCall,
    toggleMute,
    toggleVideo,
    endCall,
  };
};

export default useVideoCall;

