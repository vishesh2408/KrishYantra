import React from 'react';
import Providers from './Providers';
import AppNavigator from '../navigation/AppNavigator';

const App = () => {
    return (
        <Providers>
            <AppNavigator />
        </Providers>
    );
};

export default App;
