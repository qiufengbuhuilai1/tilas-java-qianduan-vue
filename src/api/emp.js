import request from "../utils/request";


//获取员工列表
export const queryPageApi=(name,gender,begin,end,page,pageSize)=>
    request.get(`/emps?name=${name}&gender=${gender}&begin=${begin}&end=${end}&page=${page}&pageSize=${pageSize}`);

//新增部门


//根据id查询部门详情


//修改部门

//删除部门

