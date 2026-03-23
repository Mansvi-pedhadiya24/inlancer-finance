"""add sub account columns to transaction

Revision ID: f14a2704baa9
Revises: 3619929b5ffa
Create Date: 2026-03-12 12:58:26.332436

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import mysql

# revision identifiers, used by Alembic.
revision: str = 'f14a2704baa9'
down_revision: Union[str, Sequence[str], None] = '3619929b5ffa'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('transaction', sa.Column('from_sub_id', sa.Integer(), nullable=True))
    op.add_column('transaction', sa.Column('to_sub_id', sa.Integer(), nullable=True))
    
    op.create_foreign_key(op.f('fk_transaction_from_sub_id'), 'transaction', 'sub_accounts', ['from_sub_id'], ['id'])
    op.create_foreign_key(op.f('fk_transaction_to_sub_id'), 'transaction', 'sub_accounts', ['to_sub_id'], ['id'])
   


def downgrade() -> None:

    op.drop_constraint(op.f('fk_transaction_from_sub_id'), 'transaction', type_='foreignkey')
    op.drop_constraint(op.f('fk_transaction_to_sub_id'), 'transaction', type_='foreignkey')
    op.drop_column('transaction', 'to_sub_id')
    op.drop_column('transaction', 'from_sub_id')
   