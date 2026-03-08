import request from "../utils/request";


//获取部门列表
// export const queryAllApi=()=>{
//     return request.get('/dept');
// }

export const queryAllApi=()=> request.get('/depts');

//新增部门
export const AddApi=(dept)=> request.post('/depts',dept);

//根据id查询部门详情
export const queryByIdApi=(id)=> request.get(`/depts/${id}`);

//修改部门
export const updateApi=(dept)=> request.put('/depts',dept);
//删除部门
export const deleteByIdApi=(id)=> request.delete(`/depts?id=${id}`);
