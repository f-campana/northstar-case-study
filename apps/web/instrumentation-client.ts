const shouldEnableReactScan =
  process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_REACT_SCAN === '1'

if (shouldEnableReactScan) {
  void import('react-scan')
    .then(({ scan }) => {
      scan({
        animationSpeed: 'fast',
        enabled: true,
        showToolbar: true,
      })
    })
    .catch((error: unknown) => {
      console.warn('React Scan failed to initialize.', error)
    })
}
