export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/engine-test/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#5B8C5A',
    navigationBarTitleText: '气运树',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F5F0E8'
  },
  lazyCodeLoading: 'requiredComponents'
})
