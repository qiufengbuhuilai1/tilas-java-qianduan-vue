<script setup>
import {ref,watch ,onMounted} from 'vue';
import {queryAllApi as queryAllClazzesApi} from '@/api/clazz';
import {queryPageApi,AddApi,queryInfoApi,updateApi,deleteApi,disciplineApi} from '@/api/stu';
import { ElMessage ,ElMessageBox} from 'element-plus';

//元数据
//学历列表数据
const degrees = ref([{ name: '初中', value: 1 },{ name: '高中', value: 2 },{ name: '大专', value: 3 },{ name: '本科', value: 4 },{ name: '硕士', value: 5 },{ name: '博士', value: 6 }])
//性别列表数据
const genders = ref([{ name: '男', value: 1 }, { name: '女', value: 2 }])
//班级列表数据
const clazzes = ref([]);

//钩子函数
onMounted(()=>{
  search();
  // 获取班级列表数据
  getClazzes();
});

// 获取班级列表数据
const getClazzes = async () => {
  const result = await queryAllClazzesApi();
  if(result){
    clazzes.value = result.data;
  }
}

// 搜索表单数据
const searchStu=ref({name: '',degree: '',clazzId:''});


// 搜索方法
const search = async () => {
  const result =await queryPageApi(searchStu.value.name,searchStu.value.degree,searchStu.value.clazzId,currentPage.value,pageSize.value);
  if(result){
    StuList.value=result.data.rows;
    total.value=result.data.total; 
  }
}

// 清空方法
const clear = () => { searchStu.value= {name: '',degree: '',clazzId:''};search();}


// 学员列表数据
const StuList = ref([]);

// 分页数据

const currentPage = ref(1)  // 当前页码
const pageSize = ref(10) // 每页条数
const background = ref(false) // 是否使用背景色
const total = ref(0) // 总条数

//每页展示条数改变时触发
const handleSizeChange = (val) => {
  search();
}
//页码改变时触发
const handleCurrentChange = (val) => {
  search();
}

//新增员工
const addStu = () => {
  dialogVisible.value=true;
  dialogTitle.value='新增员工';
  students.value={
    name: "",
    no: "",
    gender: "",
    phone: "",
    idCard: "",
    isCollege:"",
    address: "",
    degree: "",
    graduationDate: "",
    clazzId: ""
  }

  //重置表单的校验规则--清除之前的校验状态
  if (stuFormRef.value){
    stuFormRef.value.resetFields();
  }
}

//Dialog对话框
//新增/修改表单
const students = ref({
  name: "",
  no: "",
  gender: "",
  phone: "",
  idCard: "",
  isCollege:"",
  address: "",
  degree: "",
  graduationDate: "",
  clazzId: ""
})

// 控制弹窗
const dialogVisible = ref(false)
const dialogTitle = ref('新增员工')

//表单引用
const stuFormRef= ref();

//表单校验规则
const rules = ref({
  name: [
    { required: true, message: '请输入学员姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '学员姓名长度应在2到10个字符之间', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z]+$/, message: '学员姓名只能包含汉字和字母', trigger: 'blur' }
  ],
  no: [
    { required: true, message: '请输入学号', trigger: 'blur' },
    { len: 10, message: '学号长度必须为10位', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9]{10}$/, message: '学号只能包含数字和字母', trigger: 'blur' }
  ],
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { len: 11, message: '手机号长度必须为11位', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号码非法', trigger: 'blur' }
  ],
  idCard: [
    { required: true, message: '请输入身份证号', trigger: 'blur' },
    { len: 18, message: '身份证号长度必须为18位', trigger: 'blur' },
    { pattern: /(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '身份证号非法', trigger: 'blur' }
  ],
  isCollege: [
    { required: true, message: '请选择是否院校学员', trigger: 'change' }
  ],
  address: [
    { required: false },
    { max: 100, message: '联系地址长度不能超过100个字符', trigger: 'blur' }
  ],
  clazzId: [
    { required: true, message: '请选择所属班级', trigger: 'change' }
  ]
});


//保存员工信息
const save = async ()=>{
  // 校验表单

  if (!stuFormRef.value) return;
  stuFormRef.value.validate(async (valid) => {//validate方法会触发表单的校验规则，参数valid表示校验结果，如果valid为true，表示表单校验通过；如果valid为false，表示表单校验失败。
    if (!valid) {
      ElMessage.error('输入信息有误');
    }
    else{
      let result;
      if(students.value.id){
        //修改学员
        result = await updateApi(students.value);
      }else{
        //新增学员
        result = await AddApi(students.value);
      }
      if(result.code){
        ElMessage.success('保存成功');
        dialogVisible.value=false;
        search();
      }else{
        ElMessage.error(result.message);
      }
    }
  });
}

//编辑员工
const edit = async (id)=>{
  const result=await queryInfoApi(id);
  if(result.code){
    dialogVisible.value=true;
    dialogTitle.value='修改员工';
    students.value=result.data;
  } 

}

//根据id删除学员
const deleteById = async (id)=>{
   ElMessageBox.confirm('确认删除学员吗？','提示',
  {    confirmButtonText: '确认',   cancelButtonText: '取消',type: 'warning',}
  ).then(async() => {
      const result=await deleteApi(id);
      if(result.code){
        ElMessage.success('删除成功');
        search();
      }else{
        ElMessage.error(result.msg);
      }
  }).catch(() => {
      ElMessage.info("删除操作已取消");
  })
}

//记录选中的员工id列表
const selectedIds = ref([]);
//多选框选中项发生变化时触发
const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map(item => item.id);
}

//批量删除员工
const deleteByIds = async ()=>{
  if(selectedIds.value.length === 0){
    ElMessage.warning('请至少选择一条记录');
    return;
  }
  ElMessageBox.confirm(`确认删除选中的${selectedIds.value.length}条员工记录吗？`,'提示',
  {    confirmButtonText: '确认',   cancelButtonText: '取消',type: 'warning',}
  ).then(async() => {
      const result=await deleteApi(selectedIds.value);
      if(result.code){
        ElMessage.success('删除成功');
        search();
      }else{
        ElMessage.error(result.msg);
      }
  }).catch(() => {
      ElMessage.info("删除操作已取消");
  })
}

// 控制弹窗显示
const violationDialogVisible = ref(false)

// 弹窗表单校验规则
const violationRules = {
  score: [
    { required: true, message: '请输入扣分', trigger: 'blur' },
    { type: 'number', min: 1, max: 20, message: '扣分范围为1-20分', trigger: 'blur' }
  ]
}

// 弹窗表单数据
const violationForm = ref({
  score: 1 ,// 默认扣1分
  id:""
})

// 弹窗表单引用（用于校验）
const violationFormRef = ref();

// 打开违规弹窗
const handleViolation = (id) => {
  violationForm.value.score = 1;
  violationForm.value.id=id;
  violationDialogVisible.value = true;
}


// 提交违规扣分
const save2 = async ()=>{
  // 校验表单

  if (!violationFormRef.value) return;
  violationFormRef.value.validate(async (valid) => {//validate方法会触发表单的校验规则，参数valid表示校验结果，如果valid为true，表示表单校验通过；如果valid为false，表示表单校验失败。
    if (!valid) {
      ElMessage.error('输入信息有误');
    }
    else{
      const result=await disciplineApi(violationForm.value.id,violationForm.value.score);
      if(result.code){
        ElMessage.success('保存成功');
        violationDialogVisible.value=false;
        search();
      }else{
        ElMessage.error(result.message);
      }
    }
  });
}
</script>

<template>
  <h1>学员管理</h1>
  <!-- 搜索栏 -->
  <div class="container">
    <el-form :inline="true" :model="searchStu" class="demo-form-inline">

      <el-form-item label="姓名">
        <el-input v-model="searchStu.name" placeholder="请输入学员姓名"/>
      </el-form-item>
      
      <el-form-item label="最高学历">
        <el-select v-model="searchStu.degree" placeholder="请选择最高学历">
          <el-option v-for="item in degrees" :key="item.value" :label="item.name" :value="item.value"/>
        </el-select>
      </el-form-item>

      <el-form-item label="所属班级">
        <el-select v-model="searchStu.clazzId" placeholder="请选择班级">
          <el-option v-for="item in clazzes" :key="item.id" :label="item.name" :value="item.id"/>
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button type="info" @click="clear">清空</el-button>
      </el-form-item>
    </el-form>
  </div>

    <!--功能按钮-->
  <div class="container">
    <el-button type="primary" @click="addStu">+新增学员</el-button>
    <el-button type="danger" @click="deleteByIds">-批量删除</el-button>
  </div>
  
    <!--数据表格-->
  <div class="container">
    <el-table :data="StuList" border style="width: 100%" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="45" align="center" />
      <el-table-column prop="name" label="姓名" width="90" align="center" />
      <el-table-column prop="no" label="学号" width="110" align="center" />
      <el-table-column prop="clazzName" label="班级" width="130" align="center" />
      <el-table-column  label="性别" width="120" align="center" >
        <template #default="scope">
          {{ scope.row.gender === 1 ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column prop="phone" label="手机号" width="120" align="center" />
      <el-table-column prop="degree" label="最高学历" width="110" align="center">
        <template #default="scope">
          <span v-if="scope.row.degree === 1">初中</span>
          <span v-else-if="scope.row.degree === 2">工作士</span>
          <span v-else-if="scope.row.degree === 3">大专</span>
          <span v-else-if="scope.row.degree === 4">本科</span>
          <span v-else-if="scope.row.degree === 5">硕士</span>
          <span v-else-if="scope.row.degree === 6">博士</span>
          <span v-else>其他</span>
        </template>
      </el-table-column>
      <el-table-column prop="violationCount" label="违规次数" width="110" align="center" />
      <el-table-column prop="violationScore" label="违规分数" width="110" align="center" />
      <el-table-column prop="updateTime" label="最后操作时间" width="200" align="center" />
      <el-table-column  label="操作" align="center">
        <template #default="scope">
          <el-button type="primary" @click="edit(scope.row.id)"><el-icon><Edit /></el-icon>编辑</el-button>
          <el-button type="warning" @click="handleViolation(scope.row.id)"><el-icon><Warning /></el-icon>违规</el-button>
          <el-button type="danger" @click="deleteById(scope.row.id)"><el-icon><Delete /></el-icon>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>

    <!-- 分页 -->
  <div class="container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[5, 10, 20, 30, 50,75,100]"
      :background="background"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>

    <!-- 新增员工/修改员工Dialog对话框 -->
   <!-- 新增/修改员工的对话框 -->
  <el-dialog v-model="dialogVisible" :title="dialogTitle">
      <el-form :model="students" label-width="120px" ref="stuFormRef" :rules="rules">
        <!-- 基本信息 -->
        <!-- 第一行 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="name">
              <el-input v-model="students.name" placeholder="请输入姓名"></el-input>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="学号" prop="no">
              <el-input v-model="students.no" placeholder="请输入学号"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别" prop="gender">
              <el-select v-model="students.gender" placeholder="请选择" style="width: 100%;">
                <el-option v-for="item in genders" :key="item.value" :label="item.name" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="students.phone" placeholder="请输入手机号"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第三行 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input v-model="students.idCard" placeholder="请输入身份证号"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否院校学员" prop="isCollege">
              <el-select v-model="students.isCollege" placeholder="请选择" style="width: 100%;">
                <el-option label="是" value="1"></el-option>
                <el-option label="否" value="0"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第四行 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系地址" prop="address">
              <el-input v-model="students.address" placeholder="请输入联系地址"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最高学历">
              <el-select v-model="students.degree" placeholder="请选择" style="width: 100%;">
                <el-option v-for="item in degrees" :key="item.value" :label="item.name" :value="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第五行 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="毕业时间">
              <el-date-picker v-model="students.graduationDate" type="date" style="width: 100%;" placeholder="请选择毕业时间" format="YYYY-MM-DD" value-format="YYYY-MM-DD"></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属班级" prop="clazzId">
              <el-select v-model="students.clazzId" placeholder="请选择" style="width: 100%;">
                <el-option v-for="item in clazzes" :key="item.id" :label="item.name" :value="item.id"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!-- 底部按钮 -->
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="save">保存</el-button>
        </span>
      </template>
  </el-dialog>

  <!-- 违规扣分弹窗 -->
  <el-dialog v-model="violationDialogVisible" title="学员违纪处理" width="400px">
    <el-form :model="violationForm" :rules="violationRules" ref="violationFormRef">
      <el-form-item label="违纪扣分" prop="score">
        <el-input-number
          v-model="violationForm.score"
          :min="1"
          :max="20"
          placeholder="请输入扣分"
        />
      </el-form-item>
    </el-form>

    <template #footer>
        <span class="dialog-footer">
          <el-button @click="violationDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="save2">确定</el-button>
        </span>
    </template>
  </el-dialog>

</template>

<style scoped>
.container{
  margin: 10px 0px;
}
</style>