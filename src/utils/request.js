import axios from 'axios'
import { ElMessage } from 'element-plus';
import router from '../router';

//创建axios实例对象
const request = axios.create({
  baseURL: '/api',
  timeout: 600000
})

//axios的请求 requst 拦截器
request.interceptors.request.use(
  (config) => { //成功回调
    //从localStorage中获取token
    const user=JSON.parse(localStorage.getItem('user'));
    if(user&&user.token){
      //在请求头中添加token
      config.headers.token= user.token;
    }
    return config
  },
  (error) => { //失败回调
    return Promise.reject(error)
  }
)


//axios的响应 response 拦截器
request.interceptors.response.use(
  (response) => { //成功回调
    return response.data
  },
  (error) => { //失败回调
    if(error.response && error.response.status === 401){ //全等
      // 处理401错误，例如跳转到登录页
      ElMessage.error('登录超时，请重新登录');
      router.push('/login');
    }else{
      ElMessage.error('接口访问异常');
    }
    return Promise.reject(error)
  }
)

export default request