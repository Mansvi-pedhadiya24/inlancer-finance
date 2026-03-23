"""rename role to role_id

Revision ID: 036dd8452e80
Revises: c3a30c2bf0ca
Create Date: 2026-03-03 16:42:31.443153

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '036dd8452e80'
down_revision: Union[str, Sequence[str], None] = 'c3a30c2bf0ca'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# def upgrade() -> None:
#     # 1. Purane 'role' column ko rename karke 'role_id' karna
#     # Note: MySQL mein 'alter_column' rename ke liye use hota hai
#     op.alter_column('users', 'role', 
#                new_column_name='role_id',
#                existing_type=sa.String(length=20),
#                type_=sa.Integer(),
#                postgresql_using='role_id::integer')


# def downgrade() -> None:
#     op.alter_column('users', 'role_id', 
#                new_column_name='role',
#                existing_type=sa.Integer(),
#                type_=sa.String(length=20))

def upgrade() -> None:
    # Hum seedha role_id add karne ki koshish karenge
    # Agar ye error de ki column exists, toh handle ho jayega
    try:
        op.add_column('users', sa.Column('role_id', sa.Integer(), server_default='1', nullable=False))
    except Exception:
        # Agar column pehle se hai, toh sirf uska type sahi karein
        op.alter_column('users', 'role_id', type_=sa.Integer())

def downgrade() -> None:
    op.drop_column('users', 'role_id')