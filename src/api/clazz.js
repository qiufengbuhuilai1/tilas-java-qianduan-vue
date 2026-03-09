import request from "../utils/request";


//获取班级列表
export const queryPageApi=(name,begin,end,page,pageSize)=>
    request.get(`/clazzs?name=${name}&begin=${begin}&end=${end}&page=${page}&pageSize=${pageSize}`);

//获取所有班级列表
export const queryAllApi=()=> request.get('/clazzs/list');

//新增班级

export const AddApi=(clazz)=> request.post('/clazzs',clazz);
//根据id查询班级详情
export const queryInfoApi=(id)=> request.get(`/clazzs/${id}`);

//修改班级
export const updateApi=(clazz)=> request.put('/clazzs',clazz);

//删除班级

export const deleteByIdApi=(id)=> request.delete(`/clazzs/${id}`);
