import request from "../utils/request";


//获取学员列表
export const queryPageApi=(name,degree,clazzId,page,pageSize)=>
    request.get(`/students?name=${name}&degree=${degree}&clazzId=${clazzId}&page=${page}&pageSize=${pageSize}`);


//新增学员

export const AddApi=(stu)=> request.post('/students',stu);

//根据id查询学员详情
export const queryInfoApi=(id)=> request.get(`/students/${id}`);
//修改学员

export const updateApi=(stu)=> request.put('/students',stu);    

//删除学员
export const deleteApi=(ids)=> request.delete(`/students/${ids}`);

//违纪处理

export const disciplineApi=(id,score)=> request.put(`/students/violation/${id}/${score}`);
