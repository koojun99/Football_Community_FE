import { useEffect, useRef, useState, useCallback } from "react";

export interface FixtureEvent {
  fixtureId: number;
  eventType: string;
  eventData: string;
  timestamp: number;
}

interface UseSSEOptions {
  onConnected?: () => void;
  onEvent?: (event: FixtureEvent) => void;
  onError?: (error: Event) => void;
}

// SSE 타임아웃: 30분 (1,800,000ms)
const SSE_TIMEOUT = 30 * 60 * 1000; // 30분

export function useSSE(fixtureId: number | null, options: UseSSEOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [events, setEvents] = useState<FixtureEvent[]>([]);
  const eventSourceRef = useRef<EventSource | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const optionsRef = useRef(options);
  const isConnectingRef = useRef(false);

  // options를 ref로 관리하여 dependency 문제 해결
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // 연결 해제 함수
  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      try {
        eventSourceRef.current.close();
      } catch (error) {
        console.error("[SSE] Error closing connection:", error);
      }
      eventSourceRef.current = null;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsConnected(false);
    isConnectingRef.current = false;
  }, []);

  useEffect(() => {
    // fixtureId가 없거나 이미 연결 중이면 연결하지 않음
    if (!fixtureId || isConnectingRef.current) {
      return;
    }

    // 기존 연결이 있으면 먼저 해제
    if (eventSourceRef.current) {
      disconnect();
    }

    isConnectingRef.current = true;
    const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
    const url = `${baseURL}/fixtures/events/${fixtureId}/subscribe`;

    try {
      const eventSource = new EventSource(url);
      eventSourceRef.current = eventSource;

      // 타임아웃 설정 (30분)
      timeoutRef.current = setTimeout(() => {
        console.log("[SSE] Connection timeout (30 minutes), closing connection");
        disconnect();
        optionsRef.current.onError?.(new Event("timeout"));
      }, SSE_TIMEOUT);

      eventSource.onopen = () => {
        setIsConnected(true);
        isConnectingRef.current = false;
        optionsRef.current.onConnected?.();
      };

      eventSource.addEventListener("connected", () => {
        setIsConnected(true);
        isConnectingRef.current = false;
        optionsRef.current.onConnected?.();
      });

      eventSource.addEventListener("fixture-event", (e: MessageEvent) => {
        try {
          const eventData: FixtureEvent = JSON.parse(e.data);
          setEvents((prev) => [...prev, eventData]);
          optionsRef.current.onEvent?.(eventData);
        } catch (error) {
          console.error("[SSE] Failed to parse event data:", error);
        }
      });

      eventSource.addEventListener("error", (e: Event) => {
        console.error("[SSE] Error event:", e);
        // CONNECTING 상태의 에러는 무시 (연결 중)
        if (eventSource.readyState === EventSource.CLOSED) {
          disconnect();
          optionsRef.current.onError?.(e);
        }
      });

      // 컴포넌트 언마운트 또는 fixtureId 변경 시 cleanup
      return () => {
        disconnect();
      };
    } catch (error) {
      console.error("[SSE] Failed to create EventSource:", error);
      isConnectingRef.current = false;
      optionsRef.current.onError?.(error as Event);
    }
  }, [fixtureId, disconnect]);

  return {
    isConnected,
    events,
    disconnect,
  };
}
