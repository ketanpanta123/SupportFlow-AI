from pydantic import BaseModel,ConfigDict,EmailStr

class CustomerAddRequest(BaseModel):
    model_config=ConfigDict(extra="forbid")
    email:EmailStr
    