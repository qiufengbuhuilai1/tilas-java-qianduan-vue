import request from "../utils/request";


//获取员工列表
export const queryPageApi=(name,gender,begin,end,page,pageSize)=>
    request.get(`/emps?name=${name}&gender=${gender}&begin=${begin}&end=${end}&page=${page}&pageSize=${pageSize}`);

//新增部门
export const AddApi=(emp)=> request.post('/emps',emp);

//根据id查询部门详情

export const queryInfoApi=(id)=> request.get(`/emps/${id}`);
//修改部门

export const updateApi=(emp)=> request.put('/emps',emp);

//删除部门

export const deleteApi=(ids)=> request.delete(`/emps?ids=${ids}`);