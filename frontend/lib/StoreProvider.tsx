"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { setupListeners } from "@reduxjs/toolkit/query";

import { makeStore, type AppStore } from "@/lib/store";

export default function StoreProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [store] = useState<AppStore>(() => makeStore());

    useEffect(() => {
        const unsubscribe = setupListeners(store.dispatch);

        return unsubscribe;
    }, [store]);

    return (
        <Provider store={store}>
            {children}
        </Provider>
    );
}