from pydantic import BaseModel

class TaskBase(BaseModel):
    text: str

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    text: str | None = None
    completed: bool | None = None

class Task(TaskBase):
    id: int
    completed: bool
    owner_id: int

    class Config:
        from_attributes = True