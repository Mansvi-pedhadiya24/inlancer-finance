"""add role_id to registration

Revision ID: 6b12e466c4d7
Revises: f14a2704baa9
Create Date: 2026-03-24 11:00:55.222208

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = '6b12e466c4d7'
down_revision: Union[str, Sequence[str], None] = 'f14a2704baa9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    
    op.add_column('registration', sa.Column('role_id', sa.Integer(), nullable=True))

    op.execute("UPDATE registration SET role_id = 1")
    
    op.alter_column('registration', 'role_id',
               existing_type=sa.Integer(),
               nullable=False)

def downgrade() -> None:
    op.drop_column('registration', 'role_id')