import { BottomTabBar, BottomTabBarProps } from "@react-navigation/bottom-tabs";
import React, { createContext, useCallback, useContext, useRef } from "react";
import {
    Animated,
    Easing,
    NativeScrollEvent,
    NativeSyntheticEvent,
} from "react-native";

type TabBarVisibilityContextValue = {
  setTabBarHidden: (hidden: boolean) => void;
  translateY: Animated.Value;
};

const TabBarVisibilityContext =
  createContext<TabBarVisibilityContextValue | null>(null);

export function BottomTabBarVisibilityProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const translateY = useRef(new Animated.Value(0)).current;

  const setTabBarHidden = useCallback(
    (hidden: boolean) => {
      Animated.timing(translateY, {
        toValue: hidden ? 120 : 0,
        duration: 180,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    },
    [translateY],
  );

  return (
    <TabBarVisibilityContext.Provider value={{ setTabBarHidden, translateY }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
}

export function useTabBarAutoHide() {
  const context = useContext(TabBarVisibilityContext);

  if (!context) {
    throw new Error(
      "useTabBarAutoHide must be used within BottomTabBarVisibilityProvider",
    );
  }

  const { setTabBarHidden } = context;
  const lastScrollY = useRef(0);

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const currentY = event.nativeEvent.contentOffset.y;
      const delta = currentY - lastScrollY.current;

      if (currentY <= 0) {
        setTabBarHidden(false);
      } else if (delta > 8) {
        setTabBarHidden(true);
      } else if (delta < -8) {
        setTabBarHidden(false);
      }

      lastScrollY.current = currentY;
    },
    [setTabBarHidden],
  );

  return { onScroll };
}

export function AnimatedBottomTabBar(props: BottomTabBarProps) {
  const context = useContext(TabBarVisibilityContext);

  if (!context) {
    return <BottomTabBar {...props} />;
  }

  return (
    <Animated.View
      style={[
        props.style,
        {
          transform: [{ translateY: context.translateY }],
        },
      ]}
    >
      <BottomTabBar {...props} />
    </Animated.View>
  );
}
